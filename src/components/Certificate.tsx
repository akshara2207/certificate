import { forwardRef } from 'react'
import type { CertificateData, SignatureData } from '../App'

interface CertificateProps {
  data: CertificateData
  signatures: SignatureData
}

const Certificate = forwardRef<HTMLDivElement, CertificateProps>(({ data, signatures }, ref) => {
  const formatDate = (dateString: string) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  // Check if dates should be shown
  const hasFromDate = data.dateFrom && data.dateFrom.trim() !== ''
  const hasToDate = data.dateTo && data.dateTo.trim() !== ''
  const showDates = hasFromDate || hasToDate

  return (
    <div ref={ref} className="cert-wrapper">
      {/* Header with Logo */}
      <img 
        src="/logo.png" 
        alt="MACFAST Header" 
        className="cert-header-img"
      />
      
      {/* Certificate Body - White section */}
      <div className="cert-body">
        {/* Award Title */}
        <div className="cert-title">
          {data.awardType}
        </div>
        
        <div className="cert-certify">
          This is to certify that
        </div>
        
        <div className="cert-name">
          {data.studentName}
        </div>
        
        {/* Certificate Text */}
        <div className="cert-content">
          of <strong>{data.collegeName}</strong> has presented a paper titled as <strong>{data.paperTitle}</strong> and it is selected as the best Paper in the <strong>{data.conferenceName}</strong> organised by <strong>{data.department}</strong>
          {showDates && (
            <>
              {hasFromDate && <> From <strong>{formatDate(data.dateFrom)}</strong></>}
              {hasToDate && <> To <strong>{formatDate(data.dateTo)}</strong></>}
            </>
          )}
        </div>
        
        {/* Signatures */}
        <div className="cert-signatures">
          <div className="cert-sign">
            {signatures.coordinator ? (
              <img src={signatures.coordinator} alt="Signature" />
            ) : (
              <div className="cert-sign-line"></div>
            )}
            <div className="cert-sign-title">{signatures.coordinatorTitle}</div>
          </div>
          
          <div className="cert-sign">
            {signatures.hod ? (
              <img src={signatures.hod} alt="Signature" />
            ) : (
              <div className="cert-sign-line"></div>
            )}
            <div className="cert-sign-title">{signatures.hodTitle}</div>
          </div>
          
          <div className="cert-sign">
            {signatures.principal ? (
              <img src={signatures.principal} alt="Signature" />
            ) : (
              <div className="cert-sign-line"></div>
            )}
            <div className="cert-sign-title">{signatures.principalTitle}</div>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <div className="cert-footer">
        <span><strong>MACFAST, Tiruvalla, Kerala, India-689101.Tel: 0469 2730301,2730303</strong></span>
        <span className="cert-footer-link">www.macfast.org</span>
      </div>
    </div>
  )
})

Certificate.displayName = 'Certificate'

export default Certificate
