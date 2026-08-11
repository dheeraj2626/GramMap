const cloudinary = require("cloudinary").v2;
const fs = require("fs");
const path = require("path");

// Configure Cloudinary if keys exist
const isCloudinaryConfigured = 
    process.env.CLOUDINARY_CLOUD_NAME && 
    process.env.CLOUDINARY_API_KEY && 
    process.env.CLOUDINARY_API_SECRET;

if (isCloudinaryConfigured) {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET
    });
}

/**
 * Uploads a local file to Cloudinary. Falls back to local path if Cloudinary is not configured or fails.
 * @param {string} localFilePath Path to the temporary local file.
 * @returns {Promise<string>} The URL of the uploaded image.
 */
async function uploadImage(localFilePath) {
    if (!localFilePath) return null;

    const fileName = path.basename(localFilePath);

    if (!isCloudinaryConfigured) {
        console.log("Cloudinary not configured. Falling back to local image URL.");
        // Return relative path. The frontend will append the base server URL if needed.
        return `/uploads/${fileName}`;
    }

    try {
        const result = await cloudinary.uploader.upload(localFilePath, {
            folder: "grammap"
        });
        
        // Clean up local temp file after uploading to Cloudinary
        try {
            fs.unlinkSync(localFilePath);
        } catch (unlinkErr) {
            console.error("Failed to delete temp file:", unlinkErr);
        }

        return result.secure_url;
    } catch (error) {
        console.error("Cloudinary upload failed, falling back to local file:", error);
        return `/uploads/${fileName}`;
    }
}

module.exports = {
    uploadImage,
    isCloudinaryConfigured
};
