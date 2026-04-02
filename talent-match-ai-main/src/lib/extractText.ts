export async function extractTextFromFile(file: File): Promise<string> {
  if (file.type === 'application/pdf') {
    return extractTextFromPDF(file);
  }
  if (file.name.endsWith('.docx')) {
    return extractTextFromDOCX(file);
  }
  throw new Error('Unsupported file type. Please upload PDF or DOCX files.');
}

async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  
  // Dynamically load pdf.js
  const script = document.createElement('script');
  script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs';
  script.type = 'module';

  // Use the global pdfjsLib if available, otherwise load via dynamic import
  const pdfjsLib = await loadPdfJs();
  
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const texts: string[] = [];
  
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    texts.push(content.items.map((item: any) => item.str).join(' '));
  }
  
  return texts.join('\n');
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pdfJsCache: any = null;

async function loadPdfJs() {
  if (pdfJsCache) return pdfJsCache;
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mod = await (Function('return import("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs")')() as Promise<any>);
  mod.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs';
  pdfJsCache = mod;
  return mod;
}

async function extractTextFromDOCX(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  
  // Load JSZip
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const JSZipModule = await (Function('return import("https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm")')() as Promise<any>);
  const JSZip = JSZipModule.default;
  
  const zip = await JSZip.loadAsync(arrayBuffer);
  const docXml = await zip.file('word/document.xml')?.async('text');
  
  if (!docXml) throw new Error('Invalid DOCX file');
  
  // Simple XML text extraction
  const text = docXml
    .replace(/<w:br[^>]*\/?>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
  
  return text;
}
