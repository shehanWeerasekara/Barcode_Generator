import os
import shutil
import pandas as pd
import barcode
from barcode.writer import ImageWriter
import qrcode
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from typing import List
import uuid

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
STATIC_DIR = "static"
EXCEL_DIR = os.path.join(UPLOAD_DIR, "excel")
IMAGE_DIR = os.path.join(UPLOAD_DIR, "images")
BARCODE_DIR = os.path.join(STATIC_DIR, "barcodes")

# Ensure directories exist
for d in [EXCEL_DIR, IMAGE_DIR, BARCODE_DIR]:
    os.makedirs(d, exist_ok=True)

# Mount static files for serving images and barcodes
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

@app.post("/upload-excel")
async def upload_excel(file: UploadFile = File(...)):
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload an Excel file.")
    
    file_path = os.path.join(EXCEL_DIR, f"{uuid.uuid4()}_{file.filename}")
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    try:
        df = pd.read_excel(file_path)
        # Convert to list of dicts and handle NaN
        data = df.where(pd.notnull(df), None).to_dict(orient="records")
        return {"filename": file.filename, "data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error parsing Excel: {str(e)}")

@app.post("/upload-images")
async def upload_images(files: List[UploadFile] = File(...)):
    saved_files = []
    for file in files:
        # Get extension
        _, ext = os.path.splitext(file.filename)
        # Assuming filename is just the Epf No or contains it
        # The user said images are named with Epf No
        epf_no = _.strip()
        
        file_path = os.path.join(IMAGE_DIR, f"{epf_no}.jpg") # Store all as .jpg for frontend consistency
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        saved_files.append(f"{epf_no}.jpg")
    
    return {"message": f"Successfully uploaded {len(saved_files)} images", "files": saved_files}

@app.get("/generate-barcode/{epf_no}")
async def generate_barcode_endpoint(epf_no: str, type: str = "qr"):
    try:
        if type == "qr":
            qr = qrcode.QRCode(version=1, box_size=10, border=5)
            qr.add_data(epf_no)
            qr.make(fit=True)
            img = qr.make_image(fill_color="black", back_color="white")
            path = os.path.join(BARCODE_DIR, f"{epf_no}_qr.png")
            img.save(path)
            return {"url": f"/static/barcodes/{epf_no}_qr.png"}
        else:
            CODE128 = barcode.get_barcode_class('code128')
            bc = CODE128(epf_no, writer=ImageWriter())
            path = os.path.join(BARCODE_DIR, f"{epf_no}_barcode")
            # ImageWriter adds .png extension automatically
            full_path = bc.save(path)
            return {"url": f"/static/barcodes/{os.path.basename(full_path)}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
