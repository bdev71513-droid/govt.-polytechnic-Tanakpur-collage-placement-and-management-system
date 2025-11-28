// Database Configuration
        const DB_NAME = "DocifyDatabase";
        const DB_VERSION = 1;
        const STORE_NAME = "files";

        // Global Variables
        let uploadedFiles = [];
        let db = null;

        // DOM Elements
        const fileInput = document.getElementById("fileInput");
        const uploadForm = document.getElementById("uploadForm");
        const fileList = document.getElementById("fileList");
        const selectedFiles = document.getElementById("selectedFiles");
        const fileListPreview = document.getElementById("fileListPreview");
        const filePreviewModal = document.getElementById("filePreviewModal");
        const modalTitle = document.getElementById("modalTitle");
        const modalBody = document.getElementById("modalBody");
        const closeModal = document.getElementById("closeModal");
        const uploadSpinner = document.getElementById("uploadSpinner");
        const loadSpinner = document.getElementById("loadSpinner");

        // Event Listeners
        document.addEventListener("DOMContentLoaded", initDashboard);
        fileInput.addEventListener("change", handleFileSelection);
        uploadForm.addEventListener("submit", handleFileUpload);
        closeModal.addEventListener("click", () => {
            filePreviewModal.style.display = "none";
        });

        // Close modal when clicking outside
        filePreviewModal.addEventListener("click", (e) => {
            if (e.target === filePreviewModal) {
                filePreviewModal.style.display = "none";
            }
        });

        // ==================== DATABASE FUNCTIONS ====================

        // Initialize IndexedDB
        function initDB() {
            return new Promise((resolve, reject) => {
                const request = indexedDB.open(DB_NAME, DB_VERSION);

                request.onerror = () => {
                    console.error("Database error:", request.error);
                    reject(request.error);
                };

                request.onsuccess = () => {
                    db = request.result;
                    console.log("Database initialized successfully");
                    resolve(db);
                };

                request.onupgradeneeded = (event) => {
                    const database = event.target.result;

                    // Create object store if it doesn't exist
                    if (!database.objectStoreNames.contains(STORE_NAME)) {
                        const store = database.createObjectStore(STORE_NAME, {
                            keyPath: "id",
                            autoIncrement: true,
                        });

                        // Create indexes for efficient querying
                        store.createIndex("name", "name", { unique: false });
                        store.createIndex("uploadDate", "uploadDate", { unique: false });
                        store.createIndex("type", "type", { unique: false });

                        console.log("Object store created successfully");
                    }
                };
            });
        }

        // Save file to database
        function saveFileToDB(fileData) {
            return new Promise((resolve, reject) => {
                if (!db) {
                    reject(new Error("Database not initialized"));
                    return;
                }

                const transaction = db.transaction([STORE_NAME], "readwrite");
                const store = transaction.objectStore(STORE_NAME);
                const request = store.add(fileData);

                request.onerror = () => {
                    console.error("Error saving file:", request.error);
                    reject(request.error);
                };

                request.onsuccess = () => {
                    console.log("File saved successfully with ID:", request.result);
                    resolve(request.result);
                };
            });
        }

        // Get all files from database
        function getAllFilesFromDB() {
            return new Promise((resolve, reject) => {
                if (!db) {
                    reject(new Error("Database not initialized"));
                    return;
                }

                const transaction = db.transaction([STORE_NAME], "readonly");
                const store = transaction.objectStore(STORE_NAME);
                const request = store.getAll();

                request.onerror = () => {
                    console.error("Error loading files:", request.error);
                    reject(request.error);
                };

                request.onsuccess = () => {
                    console.log("Files loaded successfully:", request.result.length);
                    resolve(request.result);
                };
            });
        }

        // Delete file from database
        function deleteFileFromDB(fileId) {
            return new Promise((resolve, reject) => {
                if (!db) {
                    reject(new Error("Database not initialized"));
                    return;
                }

                const transaction = db.transaction([STORE_NAME], "readwrite");
                const store = transaction.objectStore(STORE_NAME);
                const request = store.delete(Number(fileId));

                request.onerror = () => {
                    console.error("Error deleting file:", request.error);
                    reject(request.error);
                };

                request.onsuccess = () => {
                    console.log("File deleted successfully with ID:", fileId);
                    resolve(request.result);
                };
            });
        }

        // ==================== APPLICATION FUNCTIONS ====================

        // Initialize dashboard
        async function initDashboard() {
            try {
                loadSpinner.style.display = "block";
                fileList.innerHTML = "";

                await initDB();
                uploadedFiles = await getAllFilesFromDB();

                loadSpinner.style.display = "none";
                renderFileList();

                console.log("Dashboard initialized with", uploadedFiles.length, "files");
            } catch (error) {
                console.error("Error initializing dashboard:", error);
                loadSpinner.style.display = "none";
                fileList.innerHTML = '<div class="empty-state">Error loading files. Please refresh the page.</div>';
            }
        }

        // Handle file selection
        function handleFileSelection() {
            const files = fileInput.files;

            if (files.length === 0) {
                selectedFiles.style.display = "none";
                return;
            }

            fileListPreview.innerHTML = "";

            for (let i = 0; i < files.length; i++) {
                const file = files[i];

                // Check file size (limit to 10MB per file)
                if (file.size > 10 * 1024 * 1024) {
                    alert(`File "${file.name}" is too large. Maximum size is 10MB.`);
                    fileInput.value = "";
                    selectedFiles.style.display = "none";
                    return;
                }

                const listItem = document.createElement("li");
                const fileSize = formatFileSize(file.size);

                listItem.innerHTML = `
                    <span>${file.name}</span>
                    <span class="file-size">${fileSize}</span>
                `;

                fileListPreview.appendChild(listItem);
            }

            selectedFiles.style.display = "block";
        }

        // Handle file upload
        async function handleFileUpload(e) {
            e.preventDefault();

            const files = fileInput.files;

            if (files.length === 0) {
                alert("Please select at least one file to upload.");
                return;
            }

            // Show loading spinner
            uploadSpinner.style.display = "inline-block";
            document.querySelector(".btn-upload").disabled = true;

            try {
                let uploadCount = 0;

                for (let i = 0; i < files.length; i++) {
                    const file = files[i];

                    // Convert file to base64 for storage
                    const fileData = await readFileAsDataURL(file);

                    const fileObject = {
                        name: file.name,
                        size: file.size,
                        type: file.type,
                        data: fileData, // Base64 encoded data
                        uploadDate: new Date().toISOString(),
                        lastModified: file.lastModified,
                    };

                    // Save to database
                    await saveFileToDB(fileObject);
                    uploadCount++;
                }

                // Reload files from database to update UI
                uploadedFiles = await getAllFilesFromDB();
                renderFileList();

                // Reset form
                uploadForm.reset();
                selectedFiles.style.display = "none";

                // Show success message
                alert(`Successfully uploaded ${uploadCount} file(s)!`);
            } catch (error) {
                console.error("Error uploading files:", error);
                alert("Error uploading files. Please try again.");
            } finally {
                // Hide loading spinner
                uploadSpinner.style.display = "none";
                document.querySelector(".btn-upload").disabled = false;
            }
        }

        // Read file as Data URL (base64)
        function readFileAsDataURL(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = (e) => reject(new Error("Error reading file"));

                reader.readAsDataURL(file);
            });
        }

        // Render the file list
        function renderFileList() {
            if (uploadedFiles.length === 0) {
                fileList.innerHTML = '<div class="empty-state">No files uploaded yet. Upload your first document! 📁</div>';
                return;
            }

            fileList.innerHTML = "";

            // Sort files by upload date (newest first)
            const sortedFiles = [...uploadedFiles].sort(
                (a, b) => new Date(b.uploadDate) - new Date(a.uploadDate)
            );

            sortedFiles.forEach((file) => {
                const fileItem = document.createElement("div");
                fileItem.className = "file-item";

                const fileIcon = getFileIcon(file.name);
                const fileSize = formatFileSize(file.size);
                const uploadDate = new Date(file.uploadDate).toLocaleDateString();

                fileItem.innerHTML = `
                    <div class="file-info">
                        <div class="file-icon">${fileIcon}</div>
                        <div class="file-details">
                            <div class="file-name" data-file-id="${file.id}">${file.name}</div>
                            <div class="file-meta">
                                <span>Size: ${fileSize}</span>
                                <span>Uploaded: ${uploadDate}</span>
                            </div>
                        </div>
                    </div>
                    <div class="file-actions">
                        <button class="btn-action btn-view" data-file-id="${file.id}">View</button>
                        <button class="btn-action btn-download" data-file-id="${file.id}">Download</button>
                        <button class="btn-action btn-delete" data-file-id="${file.id}">Delete</button>
                    </div>
                `;

                fileList.appendChild(fileItem);
            });

            // Add event listeners to the buttons
            attachFileEventListeners();
        }

        // Attach event listeners to file actions
        function attachFileEventListeners() {
            document.querySelectorAll(".btn-view").forEach((btn) => {
                btn.addEventListener("click", (e) => {
                    const fileId = e.target.getAttribute("data-file-id");
                    openFilePreview(fileId);
                });
            });

            document.querySelectorAll(".btn-download").forEach((btn) => {
                btn.addEventListener("click", (e) => {
                    const fileId = e.target.getAttribute("data-file-id");
                    downloadFile(fileId);
                });
            });

            document.querySelectorAll(".btn-delete").forEach((btn) => {
                btn.addEventListener("click", (e) => {
                    const fileId = e.target.getAttribute("data-file-id");
                    deleteFile(fileId);
                });
            });

            // Add event listeners to file names for preview
            document.querySelectorAll(".file-name").forEach((name) => {
                name.addEventListener("click", (e) => {
                    const fileId = e.target.getAttribute("data-file-id");
                    openFilePreview(fileId);
                });
            });
        }

        // Open file preview
        function openFilePreview(fileId) {
            const file = uploadedFiles.find((f) => f.id == fileId);

            if (!file) {
                alert("File not found!");
                return;
            }

            modalTitle.textContent = `Preview: ${file.name}`;
            modalBody.innerHTML = "";

            // Display different content based on file type
            if (file.type.startsWith("image/")) {
                const img = document.createElement("img");
                img.src = file.data;
                img.alt = file.name;
                img.className = "file-preview";
                modalBody.appendChild(img);
            } else if (file.type === "text/plain") {
                // For text files, extract text from base64
                try {
                    const textContent = atob(file.data.split(",")[1]);
                    const textPreview = document.createElement("div");
                    textPreview.className = "preview-text";
                    textPreview.textContent = textContent;
                    modalBody.appendChild(textPreview);
                } catch (error) {
                    showUnsupportedPreview(file);
                }
            } else if (file.type === "application/pdf") {
                // For PDF files, show message about PDF viewer
                const pdfPreview = document.createElement("div");
                pdfPreview.className = "preview-text";
                pdfPreview.innerHTML = `
                    <strong>PDF Preview</strong><br><br>
                    File: ${file.name}<br>
                    Size: ${formatFileSize(file.size)}<br>
                    Uploaded: ${new Date(file.uploadDate).toLocaleDateString()}<br><br>
                    <em>Click Download to get the PDF file.</em>
                `;
                modalBody.appendChild(pdfPreview);
            } else {
                showUnsupportedPreview(file);
            }

            filePreviewModal.style.display = "flex";
        }

        // Show unsupported file preview
        function showUnsupportedPreview(file) {
            const unsupportedMsg = document.createElement("div");
            unsupportedMsg.className = "unsupported-file";
            unsupportedMsg.innerHTML = `
                <p>Preview not available for this file type.</p>
                <p>File type: ${file.type || "Unknown"}</p>
                <p>Size: ${formatFileSize(file.size)}</p>
                <p>Uploaded: ${new Date(file.uploadDate).toLocaleDateString()}</p>
                <br>
                <p>You can still download the file to view it.</p>
            `;
            modalBody.appendChild(unsupportedMsg);
        }

        // Download file
        function downloadFile(fileId) {
            const file = uploadedFiles.find((f) => f.id == fileId);

            if (!file) {
                alert("File not found!");
                return;
            }

            // Create a temporary anchor element to trigger download
            const a = document.createElement("a");
            a.href = file.data;
            a.download = file.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }

        // Delete file
        async function deleteFile(fileId) {
            if (!confirm("Are you sure you want to delete this file? This action cannot be undone.")) {
                return;
            }

            try {
                await deleteFileFromDB(fileId);
                uploadedFiles = uploadedFiles.filter((f) => f.id != fileId);
                renderFileList();

                // Show success message
                const file = uploadedFiles.find((f) => f.id == fileId);
                if (file) {
                    alert(`"${file.name}" has been deleted successfully.`);
                }
            } catch (error) {
                console.error("Error deleting file:", error);
                alert("Error deleting file. Please try again.");
            }
        }

        // ==================== HELPER FUNCTIONS ====================

        // Helper function to get file icon based on file extension
        function getFileIcon(filename) {
            const ext = filename.split(".").pop().toLowerCase();

            const iconMap = {
                pdf: "📄",
                doc: "📝",
                docx: "📝",
                txt: "📄",
                jpg: "🖼️",
                jpeg: "🖼️",
                png: "🖼️",
                gif: "🖼️",
                zip: "📦",
                rar: "📦",
                mp4: "🎬",
                mp3: "🎵",
                xls: "📊",
                xlsx: "📊",
                ppt: "📊",
                pptx: "📊",
            };

            return iconMap[ext] || "📁";
        }

        // Helper function to format file size
        function formatFileSize(bytes) {
            if (bytes === 0) return "0 Bytes";

            const k = 1024;
            const sizes = ["Bytes", "KB", "MB", "GB"];
            const i = Math.floor(Math.log(bytes) / Math.log(k));

            return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
        }