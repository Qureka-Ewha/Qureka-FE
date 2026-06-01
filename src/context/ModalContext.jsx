import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ModalContext = createContext(null);

const overlayStyle = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  zIndex: 2000,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '24px',
  boxSizing: 'border-box',
};

const dialogStyle = {
  width: 'min(440px, 100%)',
  backgroundColor: 'white',
  borderRadius: '20px',
  boxShadow: '0 24px 64px rgba(0, 0, 0, 0.2)',
  padding: '32px 28px 24px',
  boxSizing: 'border-box',
};

const messageStyle = {
  margin: '0 0 24px',
  fontSize: '17px',
  color: '#333',
  fontWeight: 'bold',
  lineHeight: 1.6,
  whiteSpace: 'pre-wrap',
};

const inputStyle = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '14px 16px',
  border: '1px solid #dfe8df',
  borderRadius: '12px',
  fontSize: '15px',
  outline: 'none',
  marginBottom: '24px',
  fontFamily: 'inherit',
  color: '#333',
};

const primaryBtn = {
  padding: '11px 24px',
  border: 'none',
  borderRadius: '24px',
  backgroundColor: '#4CAF50',
  color: 'white',
  cursor: 'pointer',
  fontWeight: 'bold',
  fontSize: '14px',
  boxShadow: '0 6px 14px rgba(76, 175, 80, 0.25)',
};

const secondaryBtn = {
  padding: '11px 22px',
  border: '1px solid #ddd',
  borderRadius: '24px',
  backgroundColor: 'white',
  color: '#555',
  cursor: 'pointer',
  fontWeight: 'bold',
  fontSize: '14px',
};

function AppModal({ modal, onClose }) {
  const inputRef = useRef(null);
  const [inputValue, setInputValue] = useState(modal?.defaultValue ?? '');

  useEffect(() => {
    setInputValue(modal?.defaultValue ?? '');
  }, [modal?.defaultValue, modal?.type]);

  useEffect(() => {
    if (modal?.type === 'prompt' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [modal?.type]);

  if (!modal) return null;

  const handleBackdrop = () => {
    if (modal.type === 'alert') {
      onClose(true);
    } else {
      onClose(modal.type === 'prompt' ? null : false);
    }
  };

  const handleConfirm = () => {
    if (modal.type === 'prompt') {
      onClose(inputValue);
      return;
    }
    onClose(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') handleBackdrop();
    if (e.key === 'Enter' && modal.type !== 'confirm') handleConfirm();
  };

  const isAlert = modal.type === 'alert';
  const isConfirm = modal.type === 'confirm';
  const isPrompt = modal.type === 'prompt';

  return (
    <div role="presentation" style={overlayStyle} onClick={handleBackdrop}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-modal-message"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        style={dialogStyle}
      >
        <p id="app-modal-message" style={{ ...messageStyle, textAlign: isAlert ? 'center' : 'left' }}>
          {modal.message}
        </p>

        {isPrompt && (
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            style={inputStyle}
            onFocus={(e) => {
              e.target.style.borderColor = '#4CAF50';
              e.target.style.boxShadow = '0 0 0 3px rgba(76, 175, 80, 0.15)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#dfe8df';
              e.target.style.boxShadow = 'none';
            }}
          />
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: isAlert ? 'center' : 'flex-end',
            gap: '10px',
          }}
        >
          {!isAlert && (
            <button type="button" style={secondaryBtn} onClick={handleBackdrop}>
              취소
            </button>
          )}
          <button type="button" style={primaryBtn} onClick={handleConfirm}>
            확인
          </button>
        </div>
      </div>
    </div>
  );
}

export function ModalProvider({ children }) {
  const [modal, setModal] = useState(null);
  const resolverRef = useRef(null);

  const closeModal = useCallback((result) => {
    setModal(null);
    const resolve = resolverRef.current;
    resolverRef.current = null;
    resolve?.(result);
  }, []);

  const openModal = useCallback((config) => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setModal(config);
    });
  }, []);

  const showAlert = useCallback(
    (message) => openModal({ type: 'alert', message }).then(() => undefined),
    [openModal],
  );

  const showConfirm = useCallback(
    (message) => openModal({ type: 'confirm', message }),
    [openModal],
  );

  const showPrompt = useCallback(
    (message, defaultValue = '') =>
      openModal({ type: 'prompt', message, defaultValue }),
    [openModal],
  );

  const value = { showAlert, showConfirm, showPrompt };

  return (
    <ModalContext.Provider value={value}>
      {children}
      <AppModal modal={modal} onClose={closeModal} />
    </ModalContext.Provider>
  );
}

export function useModal() {
  const ctx = useContext(ModalContext);
  if (!ctx) {
    throw new Error('useModal must be used within ModalProvider');
  }
  return ctx;
}
