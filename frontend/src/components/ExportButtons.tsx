import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import toast from 'react-hot-toast';

export default function ExportButtons() {
  const exportPng = async () => {
    const container = document.getElementById('floorplan-container');
    if (!container) return;
    const dataUrl = await toPng(container);
    const link = document.createElement('a');
    link.download = 'floorplan.png';
    link.href = dataUrl;
    link.click();
    toast.success('Exported to PNG');
  };

  const exportPdf = () => {
    const doc = new jsPDF();
    doc.text('Floorplan', 10, 10);
    doc.save('floorplan.pdf');
    toast.success('Exported to PDF');
  };

  return (
    <div className="flex gap-2">
      <button onClick={exportPng} className="bg-green-500 text-white px-4 py-2 rounded">Export PNG</button>
      <button onClick={exportPdf} className="bg-red-500 text-white px-4 py-2 rounded">Export PDF</button>
    </div>
  );
}
