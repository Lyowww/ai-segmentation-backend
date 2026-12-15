import { useState, useRef } from 'react';
import UsageDetails from './components/UsageDetails';
import RequestDuration from './components/RequestDuration';
import { analyzePackaging } from './api/client';
import './App.css';

const STATUS_VIEW = {
  valid: { tone: 'success', title: '✅ Valid — all items awarded' },
  partially_valid: { tone: 'warning', title: '⚠️ Partially valid — some items not awarded' },
  invalid: { tone: 'danger', title: '❌ Invalid — no awarded items' },
  no_packaging_detected: { tone: 'danger', title: '❌ No packaging detected' }
};

const NOT_AWARDED_LABELS = {
  not_on_list: 'Not on the rewarded product list',
  low_confidence: 'On the rewarded list, but the confidence is too low'
};

// Why an item is accepted (`accepted_by` in the API response).
const ACCEPTED_BY_LABELS = {
  loreal_brand: "L'Oréal Group product",
  competition_list: 'On the accepted competition list'
};

const NOT_ACCEPTED_LABELS = {
  not_recognised: "Not a L'Oréal Group product and not on the accepted competition list",
  low_confidence: 'Recognised as an accepted product, but the confidence is too low'
};

const getConfidenceColor = (confidence) => {
  const percentage = confidence * 100;
  if (percentage < 40) return '#ef4444';
  if (percentage < 75) return '#f59e0b';
  return '#10b981';
};

// What the AI read from the pack: brand, range and family.
const describeItem = (item) =>
  [item.brand, item.sub_brand, item.family].filter(Boolean).join(' · ') || 'Unidentified packaging';

// The entry of the client's rewarded list the item was matched to.
const describeListEntry = (matched) =>
  [matched.brand, matched.sub_brand, matched.family].filter(Boolean).join(' › ');

function ConfidenceBar({ confidence }) {
  const value = Number.isFinite(confidence) ? confidence : 0;
  return (
    <div className="result-confidence">
      <span className="confidence-label">Confidence:</span>
      <div className="confidence-bar">
        <div
          className="confidence-fill"
          style={{ width: `${Math.min(value * 100, 100)}%`, background: getConfidenceColor(value) }}
        >
          <span className="confidence-text">{(value * 100).toFixed(0)}%</span>
        </div>
      </div>
    </div>
  );
}

function PackagingRecognition() {
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [requestDurationMs, setRequestDurationMs] = useState(null);
  const [usageSummary, setUsageSummary] = useState(null);
  const [apiProvider, setApiProvider] = useState('openai');
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImage(file);
    setImageUrl(URL.createObjectURL(file));
    setSummary(null);
    setError(null);
    setUsageSummary(null);
    setRequestDurationMs(null);
  };

  const handleAnalyze = async () => {
    if (!image) {
      alert('Please upload the image before analyzing.');
      return;
    }

    setIsProcessing(true);
    setSummary(null);
    setError(null);
    setElapsedSeconds(0);
    setRequestDurationMs(null);
    setUsageSummary(null);

    const secondsInterval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    const startTime = performance.now();

    try {
      const { data, usage } = await analyzePackaging({ image, provider: apiProvider });
      setRequestDurationMs(Math.round(performance.now() - startTime));
      setSummary(data || null);
      setUsageSummary(usage);
    } catch (err) {
      console.error('Analysis error:', err);
      setError('Something went wrong, please try again later.');
    } finally {
      clearInterval(secondsInterval);
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImage(null);
    setImageUrl(null);
    setSummary(null);
    setError(null);
    setUsageSummary(null);
    setRequestDurationMs(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const statusView = summary ? STATUS_VIEW[summary.validation_status] || STATUS_VIEW.invalid : null;
  const items = summary?.items || [];
  const awardedItems = items.filter((item) => item.awarded);
  const acceptedOnlyItems = items.filter((item) => item.accepted && !item.awarded);
  const notAcceptedItems = items.filter((item) => !item.accepted);

  return (
    <div className="container">
      <header className="header">
        <h1>Recypic ♻️ - L'Oréal Packaging Recognition</h1>
        <p className="subtitle">
          Upload a single photo to detect and count packaging and check it against the accepted
          and rewarded product lists
        </p>
      </header>

      <div className="api-selector-section api-selector-compact api-selector-inline">
        <label htmlFor="api-provider-packaging" className="api-selector-label">
          <strong>AI:</strong>
        </label>
        <select
          id="api-provider-packaging"
          value={apiProvider}
          onChange={(e) => setApiProvider(e.target.value)}
          className="api-selector"
          disabled={isProcessing}
        >
          <option value="openai">OpenAI</option>
          <option value="gemini">Gem 3</option>
        </select>
      </div>

      <div className="upload-section">
        {!imageUrl ? (
          <div className="upload-options">
            <div className="upload-option upload-option-upload">
              <div className="upload-option-icon">📷</div>
              <p>Upload Photo</p>
              <button className="btn btn-primary" onClick={() => fileInputRef.current?.click()}>
                Select File
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </div>

            <div className="upload-option upload-option-camera">
              <div className="upload-option-icon">📸</div>
              <p>Take Picture</p>
              <button className="btn btn-secondary" onClick={() => cameraInputRef.current?.click()}>
                Open Camera
              </button>
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </div>
          </div>
        ) : (
          <div className="image-preview-section">
            <div className="image-container">
              <img src={imageUrl} alt="Preview" className="preview-image" />
            </div>
            <div className="action-buttons">
              <button className="btn btn-primary" onClick={handleAnalyze} disabled={isProcessing}>
                {isProcessing ? '🔄 Analyzing...' : '🤖 Analyze'}
              </button>
              <button className="btn btn-outline" onClick={handleReset} disabled={isProcessing}>
                ✨ Reset
              </button>
            </div>
          </div>
        )}
      </div>

      {isProcessing && (
        <div className="processing">
          <div className="spinner"></div>
          <p>Analyzing image... {elapsedSeconds}s</p>
        </div>
      )}

      {error && (
        <div className="results error">
          <p>{error}</p>
        </div>
      )}

      {!error && summary && (
        <div className="results">
          <h2>Packaging Results</h2>

          <div className={`notice notice--${statusView.tone}`}>
            <h3 className={`notice__title notice__title--${statusView.tone}`} style={{ margin: 0 }}>
              {statusView.title}
            </h3>
          </div>

          <div className="packaging-counters">
            <div className="packaging-counter packaging-counter--accepted">
              <span className="packaging-counter__value">{summary.accepted_count}</span>
              <span className="packaging-counter__label">Accepted</span>
            </div>
            <div className="packaging-counter packaging-counter--awarded">
              <span className="packaging-counter__value">{summary.awarded_count}</span>
              <span className="packaging-counter__label">Awarded</span>
            </div>
            <div className="packaging-counter packaging-counter--rejected">
              <span className="packaging-counter__value">{summary.not_accepted_count}</span>
              <span className="packaging-counter__label">Not accepted</span>
            </div>
            <div className="packaging-counter">
              <span className="packaging-counter__value">{summary.total_count}</span>
              <span className="packaging-counter__label">Total items</span>
            </div>
          </div>

          {awardedItems.length > 0 && (
            <>
              <h3 className="packaging-section-title">Accepted and awarded</h3>
              {awardedItems.map((item, index) => (
                <div key={`awarded-${index}`} className="result-item packaging-item">
                  <div className="result-header packaging-item-header">
                    <h3>{describeItem(item)}</h3>
                    <span className="packaging-quantity">× {item.quantity}</span>
                  </div>
                  <span className="packaging-tag">On the rewarded list</span>
                  <div className="result-details packaging-details">
                    <div className="result-detail-item">
                      <div className="detail-header">
                        <strong>List entry:</strong>{' '}
                        <span className="detail-value">{describeListEntry(item.matched)}</span>
                      </div>
                    </div>
                  </div>
                  <ConfidenceBar confidence={item.confidence} />
                </div>
              ))}
            </>
          )}

          {acceptedOnlyItems.length > 0 && (
            <>
              <h3 className="packaging-section-title">Accepted, not awarded</h3>
              {acceptedOnlyItems.map((item, index) => (
                <div key={`accepted-${index}`} className="result-item packaging-item">
                  <div className="result-header packaging-item-header">
                    <h3>{describeItem(item)}</h3>
                    <span className="packaging-quantity">× {item.quantity}</span>
                  </div>
                  <span className="packaging-tag packaging-tag--accepted">
                    {ACCEPTED_BY_LABELS[item.accepted_by] || 'Accepted'}
                  </span>
                  <div className="result-details packaging-details">
                    <div className="result-detail-item">
                      <div className="detail-header">
                        <strong>Not awarded:</strong>{' '}
                        <span className="detail-value">
                          {NOT_AWARDED_LABELS[item.reason] || NOT_AWARDED_LABELS.not_on_list}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ConfidenceBar confidence={item.confidence} />
                </div>
              ))}
            </>
          )}

          {notAcceptedItems.length > 0 && (
            <>
              <h3 className="packaging-section-title">Not accepted</h3>
              {notAcceptedItems.map((item, index) => {
                const recognised = Boolean(item.accepted_by || item.matched);
                return (
                  <div key={`not-accepted-${index}`} className="result-item result-item--muted">
                    <div className="result-header packaging-item-header">
                      <h3>{describeItem(item)}</h3>
                      <span className="packaging-quantity">× {item.quantity}</span>
                    </div>
                    <div className="detail-header">
                      <strong>Reason:</strong>{' '}
                      <span className="detail-value">
                        {recognised
                          ? `${NOT_ACCEPTED_LABELS.low_confidence} (${Math.round(item.confidence * 100)}%)`
                          : NOT_ACCEPTED_LABELS.not_recognised}
                      </span>
                    </div>
                    {item.matched && (
                      <div className="detail-header">
                        <strong>List entry:</strong>{' '}
                        <span className="detail-value">{describeListEntry(item.matched)}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}

      <RequestDuration durationMs={requestDurationMs} label="Compressed Request" />
      <UsageDetails usage={usageSummary} />

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-logo">♻️ Recypic</span>
          </div>
          <div className="footer-links">
            <a href="#privacy" className="footer-link">Privacy Policy</a>
            <span className="footer-separator">•</span>
            <a href="#terms" className="footer-link">Terms of Service</a>
            <span className="footer-separator">•</span>
            <a href="#about" className="footer-link">About</a>
          </div>
          <div className="footer-copyright">
            <p>&copy; {new Date().getFullYear()} Recypic. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PackagingRecognition;
