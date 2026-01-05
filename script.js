const cloudName = "dd81ryglo";
const uploadPreset = "image_upload_unsigned";

const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const gallery = document.getElementById("gallery");

/* =========================
   CAMERA ACCESS
========================= */
navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => {
        video.srcObject = stream;
    })
    .catch(err => {
        console.error(err);
        alert("Camera access denied or unavailable");
    });

/* =========================
   CAPTURE PHOTO
========================= */
function capturePhoto() {
    if (!video.videoWidth) {
        alert("Camera not ready");
        return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(blob => {
        uploadToCloudinary(blob);
    }, "image/jpeg", 0.9);
}

/* =========================
   UPLOAD FILE
========================= */
function uploadFile() {
    const fileInput = document.getElementById("fileInput");
    const file = fileInput.files[0];

    if (!file) {
        alert("Please choose an image");
        return;
    }

    uploadToCloudinary(file);
}

/* =========================
   CLOUDINARY UPLOAD
========================= */
function uploadToCloudinary(file) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);

    fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        addToGallery(data.secure_url);
    })
    .catch(err => {
        console.error(err);
        alert("Upload failed");
    });
}

/* =========================
   ADD IMAGE TO GALLERY
========================= */
function addToGallery(url) {
    const card = document.createElement("div");
    card.className = "photo";

    card.innerHTML = `
        <img src="${url}" alt="Uploaded photo" loading="lazy">
        <div class="photo-footer">
            <span>Public Image</span>
            <button onclick="downloadImage('${url}')">Download</button>
        </div>
    `;

    gallery.prepend(card);
}

/* =========================
   FORCE DOWNLOAD (REAL)
========================= */
function downloadImage(url) {
    fetch(url)
        .then(res => res.blob())
        .then(blob => {
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "greenvault-photo.jpg";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);
        })
        .catch(err => console.error("Download error:", err));
}
