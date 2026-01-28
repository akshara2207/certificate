import { useState, useRef } from 'react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import { Download, Users, FileText, PenTool, Building2, FileArchive } from 'lucide-react'
import Certificate from './components/Certificate'

export interface CertificateData {
  awardType: string
  studentName: string
  collegeName: string
  paperTitle: string
  conferenceName: string
  department: string
  dateFrom: string
  dateTo: string
}

export interface SignatureData {
  coordinator: string
  coordinatorTitle: string
  hod: string
  hodTitle: string
  principal: string
  principalTitle: string
}

function App() {
  const [awardType, setAwardType] = useState('BEST PAPER AWARD')
  const [studentNames, setStudentNames] = useState('')
  const [collegeName, setCollegeName] = useState('')
  const [paperTitle, setPaperTitle] = useState('')
  const [conferenceName, setConferenceName] = useState('INTERNATIONAL CONFERENCE ON "VIKSIT BHARAT 2047: INTEGRATING BUSINESS, TECHNOLOGY AND COMPUTATIONAL MATHEMATICS FOR SUSTAINABLE FUTURE"')
  const [department, setDepartment] = useState('DEPARTMENT OF COMPUTER APPLICATIONS')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  
  const [signatures, setSignatures] = useState<SignatureData>({
    coordinator: '',
    coordinatorTitle: 'Coordinator',
    hod: '',
    hodTitle: 'Head Of the Department',
    principal: '',
    principalTitle: 'Principal'
  })

  const [previewIndex, setPreviewIndex] = useState(0)
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState('')
  const certificateRefs = useRef<(HTMLDivElement | null)[]>([])

  // Parse student names from textarea (one per line)
  const students = studentNames
    .split('\n')
    .map(name => name.trim())
    .filter(name => name !== '')
    .slice(0, 10)

  const handleSignatureUpload = (field: 'coordinator' | 'hod' | 'principal', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setSignatures(prev => ({ ...prev, [field]: reader.result as string }))
      }
      reader.readAsDataURL(file)
    }
  }

  const generateZipWithPDFs = async () => {
    if (students.length === 0) return
    
    setIsGenerating(true)
    setProgress('Preparing...')
    
    const zip = new JSZip()
    
    // Wait a bit for refs to be ready
    await new Promise(resolve => setTimeout(resolve, 500))
    
    for (let i = 0; i < students.length; i++) {
      setProgress(`Generating certificate ${i + 1} of ${students.length}...`)
      
      const element = certificateRefs.current[i]
      if (element) {
        try {
          const canvas = await html2canvas(element, {
            scale: 3,
            useCORS: true,
            logging: false,
            backgroundColor: null,
            removeContainer: true,
            allowTaint: true
          })
          
          // Create PDF for this certificate (A4 Portrait)
          const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
          })
          
          const imgData = canvas.toDataURL('image/png', 1.0)
          const pdfWidth = pdf.internal.pageSize.getWidth()
          const pdfHeight = pdf.internal.pageSize.getHeight()
          
          // Fill A4 page completely
          pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
          
          // Add PDF to zip
          const pdfBlob = pdf.output('blob')
          const fileName = `certificate_${students[i].replace(/[^a-zA-Z0-9]/g, '_')}.pdf`
          zip.file(fileName, pdfBlob)
        } catch (error) {
          console.error(`Error generating certificate for ${students[i]}:`, error)
        }
      }
    }
    
    setProgress('Creating ZIP file...')
    
    // Generate and download ZIP
    const zipBlob = await zip.generateAsync({ type: 'blob' })
    saveAs(zipBlob, `certificates_${new Date().toISOString().split('T')[0]}.zip`)
    
    setIsGenerating(false)
    setProgress('')
  }

  const downloadSinglePDF = async (index: number) => {
    const element = certificateRefs.current[index]
    if (element && students[index]) {
      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        logging: false,
        backgroundColor: null,
        removeContainer: true,
        allowTaint: true
      })
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      })
      
      const imgData = canvas.toDataURL('image/png', 1.0)
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      
      // Fill A4 page completely
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
      pdf.save(`certificate_${students[index].replace(/[^a-zA-Z0-9]/g, '_')}.pdf`)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="MACFAST" className="h-12 object-contain" />
            <div>
              <h1 className="text-lg font-semibold text-foreground">Certificate Generator</h1>
              <p className="text-xs text-muted-foreground">Generate participation certificates</p>
            </div>
          </div>
          <button 
            onClick={generateZipWithPDFs}
            disabled={students.length === 0 || isGenerating}
            className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileArchive size={18} />
            {isGenerating ? progress : `Download ZIP (${students.length} PDFs)`}
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Form */}
          <div className="space-y-4">
            {/* Award Type */}
            <div className="form-section">
              <div className="form-section-title">
                <FileText size={18} className="text-primary" />
                Award Details
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Award Type</label>
                  <select 
                    value={awardType}
                    onChange={(e) => setAwardType(e.target.value)}
                    className="form-input"
                  >
                    <option value="BEST PAPER AWARD">BEST PAPER AWARD</option>
                    <option value="PARTICIPATION CERTIFICATE">PARTICIPATION CERTIFICATE</option>
                    <option value="CERTIFICATE OF APPRECIATION">CERTIFICATE OF APPRECIATION</option>
                    <option value="CERTIFICATE OF EXCELLENCE">CERTIFICATE OF EXCELLENCE</option>
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Paper Title</label>
                  <input 
                    type="text"
                    value={paperTitle}
                    onChange={(e) => setPaperTitle(e.target.value)}
                    placeholder="e.g., ML AND AI"
                    className="form-input"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">College Name</label>
                  <input 
                    type="text"
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                    placeholder="e.g., ABC COLLEGE"
                    className="form-input"
                  />
                </div>
              </div>
            </div>

            {/* Conference Details */}
            <div className="form-section">
              <div className="form-section-title">
                <Building2 size={18} className="text-primary" />
                Conference Details
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Conference Name</label>
                  <textarea 
                    value={conferenceName}
                    onChange={(e) => setConferenceName(e.target.value)}
                    className="form-input form-textarea"
                    rows={3}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Department</label>
                  <input 
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="form-field">
                    <label className="form-label">From Date</label>
                    <input 
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">To Date</label>
                    <input 
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Students - Bulk Input */}
            <div className="form-section">
              <div className="form-section-title">
                <Users size={18} className="text-primary" />
                Student Names ({students.length}/10)
              </div>
              <div className="form-field">
                <label className="form-label">Enter up to 10 student names (one per line)</label>
                <textarea 
                  value={studentNames}
                  onChange={(e) => setStudentNames(e.target.value)}
                  className="form-input font-mono"
                  rows={10}
                  placeholder="KRIPA&#10;JOHN DOE&#10;JANE SMITH&#10;RAHUL KUMAR&#10;PRIYA NAIR&#10;..."
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Paste or type student names, one per line. Maximum 10 students.
                </p>
              </div>
            </div>

            {/* Signatures */}
            <div className="form-section">
              <div className="form-section-title">
                <PenTool size={18} className="text-primary" />
                Signatures
              </div>
              <div className="grid grid-cols-3 gap-4">
                {/* Coordinator */}
                <div className="form-field">
                  <label className="form-label">Coordinator</label>
                  <div className="signature-upload">
                    <input 
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleSignatureUpload('coordinator', e)}
                      className="hidden"
                      id="sig-coordinator"
                    />
                    <label htmlFor="sig-coordinator" className="cursor-pointer block">
                      {signatures.coordinator ? (
                        <img src={signatures.coordinator} alt="Coordinator" className="signature-preview mx-auto" />
                      ) : (
                        <span className="text-sm text-muted-foreground">Upload</span>
                      )}
                    </label>
                  </div>
                  <input 
                    type="text"
                    value={signatures.coordinatorTitle}
                    onChange={(e) => setSignatures(prev => ({ ...prev, coordinatorTitle: e.target.value }))}
                    className="form-input text-sm mt-2"
                    placeholder="Title"
                  />
                </div>

                {/* HOD */}
                <div className="form-field">
                  <label className="form-label">Head of Department</label>
                  <div className="signature-upload">
                    <input 
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleSignatureUpload('hod', e)}
                      className="hidden"
                      id="sig-hod"
                    />
                    <label htmlFor="sig-hod" className="cursor-pointer block">
                      {signatures.hod ? (
                        <img src={signatures.hod} alt="HOD" className="signature-preview mx-auto" />
                      ) : (
                        <span className="text-sm text-muted-foreground">Upload</span>
                      )}
                    </label>
                  </div>
                  <input 
                    type="text"
                    value={signatures.hodTitle}
                    onChange={(e) => setSignatures(prev => ({ ...prev, hodTitle: e.target.value }))}
                    className="form-input text-sm mt-2"
                    placeholder="Title"
                  />
                </div>

                {/* Principal */}
                <div className="form-field">
                  <label className="form-label">Principal</label>
                  <div className="signature-upload">
                    <input 
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleSignatureUpload('principal', e)}
                      className="hidden"
                      id="sig-principal"
                    />
                    <label htmlFor="sig-principal" className="cursor-pointer block">
                      {signatures.principal ? (
                        <img src={signatures.principal} alt="Principal" className="signature-preview mx-auto" />
                      ) : (
                        <span className="text-sm text-muted-foreground">Upload</span>
                      )}
                    </label>
                  </div>
                  <input 
                    type="text"
                    value={signatures.principalTitle}
                    onChange={(e) => setSignatures(prev => ({ ...prev, principalTitle: e.target.value }))}
                    className="form-input text-sm mt-2"
                    placeholder="Title"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Preview */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="form-section p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Preview (A4 Portrait)</h3>
                {students.length > 0 && (
                  <div className="flex items-center gap-2">
                    <select 
                      value={previewIndex}
                      onChange={(e) => setPreviewIndex(Number(e.target.value))}
                      className="form-input py-1 px-2 text-sm"
                    >
                      {students.map((student, i) => (
                        <option key={i} value={i}>
                          {student}
                        </option>
                      ))}
                    </select>
                    <button 
                      onClick={() => downloadSinglePDF(previewIndex)}
                      className="btn btn-secondary py-2 px-3 text-sm"
                      title="Download this certificate as PDF"
                    >
                      <Download size={14} />
                    </button>
                  </div>
                )}
              </div>
              
              <div className="overflow-hidden rounded-lg">
                <div className="transform scale-[0.52] origin-top-left" style={{ width: '310px', marginBottom: '-400px' }}>
                  <Certificate 
                    data={{
                      awardType,
                      studentName: students[previewIndex] || 'STUDENT NAME',
                      collegeName: collegeName || 'COLLEGE NAME',
                      paperTitle: paperTitle || 'PAPER TITLE',
                      conferenceName,
                      department,
                      dateFrom,
                      dateTo
                    }}
                    signatures={signatures}
                  />
                </div>
              </div>
              
              {students.length > 0 && (
                <p className="text-xs text-muted-foreground mt-3 text-center">
                  Showing preview for: <strong>{students[previewIndex]}</strong>
                </p>
              )}
            </div>

            {/* Hidden certificates for PDF generation */}
            <div className="fixed -left-[9999px] top-0">
              {students.map((student, index) => (
                <div key={`cert-${index}-${student}`}>
                  <Certificate 
                    ref={(el) => { certificateRefs.current[index] = el }}
                    data={{
                      awardType,
                      studentName: student,
                      collegeName: collegeName || 'COLLEGE NAME',
                      paperTitle: paperTitle || 'PAPER TITLE',
                      conferenceName,
                      department,
                      dateFrom,
                      dateTo
                    }}
                    signatures={signatures}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
