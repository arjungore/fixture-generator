import React, { useState, useRef } from 'react';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

const ImageCropModal = ({ image, onCropComplete, onClose }) => {
  const [crop, setCrop] = useState({
    unit: '%',
    width: 90,
    aspect: 1,
    x: 5,
    y: 5
  });
  const [completedCrop, setCompletedCrop] = useState(null);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const imgRef = useRef(null);
  const previewCanvasRef = useRef(null);

  const onLoad = (img) => {
    imgRef.current = img;
    setError(null);
  };

  const makeClientCrop = async (crop) => {
    try {
      setIsProcessing(true);
      if (imgRef.current && crop.width && crop.height) {
        const croppedImage = await getCroppedImg(
          imgRef.current,
          crop,
          'cropped-image.jpeg'
        );
        if (croppedImage) {
          return croppedImage;
        }
      }
      return null;
    } catch (err) {
      setError('Failed to crop image. Please try again.');
      console.error('Error cropping image:', err);
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApply = async () => {
    if (!completedCrop || error) return;
    
    try {
      setIsProcessing(true);
      const croppedImage = await makeClientCrop(completedCrop);
      if (croppedImage) {
        onCropComplete(croppedImage);
        onClose();
      }
    } catch (err) {
      setError('Failed to apply crop. Please try again.');
      console.error('Error applying crop:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const getCroppedImg = (image, crop, fileName) => {
    return new Promise((resolve, reject) => {
      try {
        const canvas = document.createElement('canvas');
        const scaleX = image.naturalWidth / image.width;
        const scaleY = image.naturalHeight / image.height;
        canvas.width = crop.width;
        canvas.height = crop.height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('No 2d context'));
          return;
        }

        ctx.drawImage(
          image,
          crop.x * scaleX,
          crop.y * scaleY,
          crop.width * scaleX,
          crop.height * scaleY,
          0,
          0,
          crop.width,
          crop.height
        );

        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Canvas is empty'));
            return;
          }
          blob.name = fileName;
          const previewUrl = window.URL.createObjectURL(blob);
          resolve(previewUrl);
        }, 'image/jpeg');
      } catch (err) {
        reject(err);
      }
    });
  };

  // Update preview canvas whenever crop changes
  React.useEffect(() => {
    if (!completedCrop || !previewCanvasRef.current || !imgRef.current) {
      return;
    }

    try {
      const image = imgRef.current;
      const canvas = previewCanvasRef.current;
      const crop = completedCrop;

      const scaleX = image.naturalWidth / image.width;
      const scaleY = image.naturalHeight / image.height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('No 2d context');
      }

      canvas.width = crop.width;
      canvas.height = crop.height;

      ctx.drawImage(
        image,
        crop.x * scaleX,
        crop.y * scaleY,
        crop.width * scaleX,
        crop.height * scaleY,
        0,
        0,
        crop.width,
        crop.height
      );
    } catch (err) {
      console.error('Error updating preview:', err);
      setError('Failed to update preview. Please try again.');
    }
  }, [completedCrop]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h3 className="text-xl font-semibold text-white">Crop Profile Picture</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
            disabled={isProcessing}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Main Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-2 rounded mb-4">
              {error}
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1 min-h-0">
              <ReactCrop
                crop={crop}
                onChange={(c) => {
                  setCrop(c);
                  setError(null);
                }}
                onComplete={setCompletedCrop}
                aspect={1}
                circularCrop
              >
                <img
                  ref={imgRef}
                  alt="Crop me"
                  src={image}
                  onLoad={onLoad}
                  className="max-w-full max-h-[50vh] object-contain mx-auto"
                  onError={() => setError('Failed to load image. Please try again.')}
                />
              </ReactCrop>
            </div>
            
            <div className="flex flex-col items-center md:w-48">
              <h4 className="text-white mb-2">Preview</h4>
              <div className="relative">
                {/* Blurred background circle */}
                <div className="w-32 h-32 rounded-full bg-gray-800 absolute blur-sm"></div>
                {/* Preview canvas */}
                <canvas
                  ref={previewCanvasRef}
                  className="w-32 h-32 rounded-full object-cover relative z-10"
                />
              </div>
              <p className="text-gray-400 text-sm mt-2 text-center">
                This is how your profile picture will appear
              </p>
            </div>
          </div>
        </div>

        {/* Footer - Fixed at bottom */}
        <div className="border-t border-gray-700 p-4 flex justify-end gap-4">
          <button
            onClick={onClose}
            disabled={isProcessing}
            className={`px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            disabled={!completedCrop || !!error || isProcessing}
            className={`px-4 py-2 flex items-center gap-2 ${
              !completedCrop || error || isProcessing
                ? 'bg-gray-500 cursor-not-allowed'
                : 'bg-lime-500 hover:bg-lime-400'
            } text-black rounded transition-colors font-semibold`}
          >
            {isProcessing ? (
              <>
                <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              'Apply'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageCropModal;
// No changes needed in this file for column width adjustments related to "seed" and "special seeding".
// The request appears to be for a table or grid component, not the image crop modal.