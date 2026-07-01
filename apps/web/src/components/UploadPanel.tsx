import { ChangeEvent, useState } from 'react';

interface UploadPanelProps {
  onUpload: (file: File) => Promise<void>;
}

export function UploadPanel({ onUpload }: UploadPanelProps) {
  const [status, setStatus] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setIsUploading(true);
    setStatus('Uploading and indexing PDF...');

    try {
      await onUpload(file);
      setStatus(`Uploaded ${file.name} successfully.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  }

  return (
    <section className="panel upload-panel">
      <div>
        <p className="eyebrow">Document Intake</p>
        <h2>Upload a PDF and turn it into traceable research context.</h2>
      </div>
      <label className={`upload-dropzone ${isUploading ? 'is-busy' : ''}`}>
        <input
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          disabled={isUploading}
        />
        <span>{isUploading ? 'Processing...' : 'Select a PDF file'}</span>
      </label>
      <p className="status-text">{status || 'Only PDF files are accepted.'}</p>
    </section>
  );
}
