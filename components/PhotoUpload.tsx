import React, { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { Button } from './Button';

interface PhotoUploadProps {
    onUpload: (file: File) => Promise<void>;
    onCancel: () => void;
    defaultPrice?: number;
}

export const PhotoUpload: React.FC<PhotoUploadProps> = ({
    onUpload,
    onCancel,
    defaultPrice = 10
}) => {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string>('');
    const [price, setPrice] = useState(defaultPrice.toString());
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            if (!selectedFile.type.startsWith('image/')) {
                alert('Por favor, selecione apenas arquivos de imagem');
                return;
            }

            if (selectedFile.size > 10 * 1024 * 1024) {
                alert('A imagem deve ter no máximo 10MB');
                return;
            }

            setFile(selectedFile);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) return;

        setLoading(true);
        try {
            await onUpload(file);
            // Reset form
            setFile(null);
            setPreview('');
            setPrice(defaultPrice.toString());
        } catch (error: any) {
            alert('Erro ao fazer upload: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const clearFile = () => {
        setFile(null);
        setPreview('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Selecione a Foto
                </label>

                {!preview ? (
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition-colors"
                    >
                        <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-gray-600 mb-1">Clique para selecionar uma foto</p>
                        <p className="text-xs text-gray-400">PNG, JPG, WEBP até 10MB</p>
                    </div>
                ) : (
                    <div className="relative">
                        <img
                            src={preview}
                            alt="Preview"
                            className="w-full h-64 object-cover rounded-lg"
                        />
                        <button
                            type="button"
                            onClick={clearFile}
                            className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                        <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                            {(file!.size / 1024 / 1024).toFixed(2)} MB
                        </div>
                    </div>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                />
            </div>

            {file && (
                <>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Preço desta Foto (R$)
                        </label>
                        <input
                            type="number"
                            step="0.50"
                            min="1"
                            required
                            className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                        />
                    </div>

                    <div className="flex space-x-3">
                        <Button
                            type="submit"
                            fullWidth
                            disabled={loading}
                        >
                            {loading ? 'Fazendo Upload...' : 'Adicionar Foto'}
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={onCancel}
                            disabled={loading}
                        >
                            Cancelar
                        </Button>
                    </div>
                </>
            )}
        </form>
    );
};
