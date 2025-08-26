// src/lib/pdf.js
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

/**
 * Takes a DOM element and downloads it as a paginated A4 PDF (portrait).
 * It handles long content, images, and keeps colors.
 */
export async function downloadPDF(element, filename = "recommendations.pdf") {
  if (!element) throw new Error("No element to export");

  // Render the DOM to a canvas
  const canvas = await html2canvas(element, {
    scale: 2,                // sharp text
    useCORS: true,           // allow images from your domain
    allowTaint: true,
    backgroundColor: "#ffffff",
    windowWidth: element.scrollWidth,
  });

  const imgData = canvas.toDataURL("image/jpeg", 0.98);

  // Set up A4 PDF
  const pdf = new jsPDF("p", "mm", "a4");
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;

  const imgWidth = pageWidth - margin * 2;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = margin;

  // First page
  pdf.addImage(imgData, "JPEG", margin, position, imgWidth, imgHeight);
  heightLeft -= pageHeight - margin * 2;

  // Extra pages
  while (heightLeft > 0) {
    pdf.addPage();
    position = margin - (imgHeight - heightLeft);
    pdf.addImage(imgData, "JPEG", margin, position, imgWidth, imgHeight);
    heightLeft -= pageHeight - margin * 2;
  }

  pdf.save(filename);
}
