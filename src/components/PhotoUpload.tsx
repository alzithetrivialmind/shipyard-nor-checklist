import React, { useRef } from 'react'
import { Camera, Image, X } from 'lucide-react'

interface PhotoUploadProps {
    photos: string[]
    onPhotosChange: (photos: string[]) => void
    maxPhotos?: number
}

const PhotoUpload: React.FC<PhotoUploadProps> = ({ photos, onPhotosChange, maxPhotos = 5 }) => {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const cameraInputRef = useRef<HTMLInputElement>(null)

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (!files) return

        Array.from(files).forEach((file) => {
            if (photos.length >= maxPhotos) return
            const reader = new FileReader()
            reader.onload = (ev) => {
                const base64 = ev.target?.result as string
                if (base64) {
                    onPhotosChange([...photos, base64])
                }
            }
            reader.readAsDataURL(file)
        })

        // Reset input
        e.target.value = ''
    }

    const removePhoto = (index: number) => {
        onPhotosChange(photos.filter((_, i) => i !== index))
    }

    return (
        <div>
            {/* Photo Preview Grid */}
            {photos.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                    {photos.map((photo, index) => (
                        <div key={index} className="relative group w-20 h-20 rounded-lg overflow-hidden border border-surface-600/50">
                            <img src={photo} alt={`Photo ${index + 1}`} className="w-full h-full object-cover" />
                            <button
                                onClick={() => removePhoto(index)}
                                className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-danger-500/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Upload Buttons */}
            {photos.length < maxPhotos && (
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => cameraInputRef.current?.click()}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-700/50 text-surface-300 text-sm hover:bg-surface-700 transition-colors cursor-pointer"
                    >
                        <Camera className="w-4 h-4" />
                        <span className="hidden sm:inline">Take Photo</span>
                    </button>
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-700/50 text-surface-300 text-sm hover:bg-surface-700 transition-colors cursor-pointer"
                    >
                        <Image className="w-4 h-4" />
                        <span className="hidden sm:inline">Gallery</span>
                    </button>
                    <span className="text-xs text-surface-500">{photos.length}/{maxPhotos}</span>

                    {/* Hidden file inputs */}
                    <input
                        ref={cameraInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                </div>
            )}
        </div>
    )
}

export default PhotoUpload
