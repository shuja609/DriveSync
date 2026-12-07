export const uploadToCloudinary = async (file) => {
    try {
        // Create a FormData instance
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', import.meta.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET);
        formData.append('cloud_name', import.meta.env.REACT_APP_CLOUDINARY_CLOUD_NAME);

        // Upload to Cloudinary using their upload endpoint
        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${import.meta.env.REACT_APP_CLOUDINARY_CLOUD_NAME}/image/upload`,
            {
                method: 'POST',
                body: formData
            }
        );

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to upload image');
        }

        const data = await response.json();
        return data.secure_url;
    } catch (error) {
        console.error('Error uploading to Cloudinary:', error);
        throw new Error('Failed to upload image. Please try again.');
    }
}; 