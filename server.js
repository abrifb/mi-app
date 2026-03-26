const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const app = express();
const PORT = 3000;


const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}


const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + ext;
    cb(null, uniqueName);
  }
});

const fileFilter = (_req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/gif'];

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de archivo no permitido. Solo JPG, PNG o GIF.'));
  }
};


const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter
});


app.use(express.static(path.join(__dirname, 'public')));


app.use('/uploads', express.static(UPLOAD_DIR));


app.post('/upload', upload.single('foto'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      ok: false,
      mensaje: 'No se recibió una imagen válida'
    });
  }

  res.status(201).json({
    ok: true,
    mensaje: 'Imagen subida correctamente',
    archivo: req.file.filename,
    ruta: `/uploads/${req.file.filename}`
  });
});


app.use((err, _req, res, _next) => {

  
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      ok: false,
      mensaje: err.message
    });
  }

  if (err) {
    return res.status(415).json({
      ok: false,
      mensaje: err.message
    });
  }

  res.status(500).json({
    ok: false,
    mensaje: 'Error interno del servidor'
  });
});


app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});