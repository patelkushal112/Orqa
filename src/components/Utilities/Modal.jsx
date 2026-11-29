import React from 'react';
import { createPortal } from 'react-dom';
import { FiX } from 'react-icons/fi';

/**
 * Modal - A sleek, contemporary modal component with purple theme
 * @param {boolean} isOpen - Whether the modal is open
 * @param {function} onClose - Function to close the modal
 * @param {string} title - Modal title
 * @param {string} size - Modal size: 'sm', 'md', 'lg', 'xl'
 * @param {boolean} showCloseButton - Whether to show the X close button
 * @param {React.ReactNode} children - Modal content
 * @param {boolean} closeOnBackdropClick - Whether clicking backdrop closes modal
 * @param {React.ReactNode} icon - Optional icon for the header
 */
const Modal = ({
  isOpen,
  onClose,
  title,
  size = 'md',
  showCloseButton = true,
  children,
  closeOnBackdropClick = true,
  icon
}) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
    '2xl': 'max-w-4xl'
  };

  const handleBackdropClick = (e) => {
    if (closeOnBackdropClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  return createPortal(
    <div 
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      {/* Modern Backdrop with blur effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/50 to-black/60 backdrop-blur-sm animate-fade-in" />
      
      {/* Modal Container */}
      <div 
        className={`
          relative w-full ${sizeClasses[size]} 
          bg-white rounded-2xl shadow-2xl 
          transform transition-all duration-300 ease-out
          animate-scale-in
          border border-white/20
          overflow-hidden
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
        
        {/* Header */}
        {(title || showCloseButton || icon) && (
          <div className="relative flex items-center justify-between px-6 py-5 bg-gradient-to-r from-[#9f76ff]/5 via-[#9f76ff]/3 to-transparent border-b border-gray-100/80">
            <div className="flex items-center gap-3">
              {icon && (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#9f76ff] to-[#8b65e6] flex items-center justify-center shadow-lg">
                  {icon}
                </div>
              )}
              {title && (
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 tracking-tight">
                    {title}
                  </h2>
                </div>
              )}
            </div>
            {showCloseButton && (
              <button
                onClick={onClose}
                className="
                  p-2.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100/80
                  transition-all duration-200 ease-out
                  focus:outline-none focus:ring-2 focus:ring-gray-200 focus:ring-offset-2
                  group
                "
              >
                <FiX 
                  size={20} 
                  className="transition-transform duration-200 group-hover:scale-110" 
                />
              </button>
            )}
          </div>
        )}

        {/* Content */}
        <div className="relative p-6">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};

/**
 * ConfirmModal - A specialized confirmation modal with purple theme
 */
export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger", // danger, warning, info, success
  isLoading = false,
  icon
}) => {
  const variantStyles = {
    danger: {
      button: "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 focus:ring-red-300",
      icon: "🗑️",
      iconBg: "from-red-100 to-red-200"
    },
    warning: {
      button: "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 focus:ring-amber-300",
      icon: "⚠️",
      iconBg: "from-amber-100 to-amber-200"
    },
    info: {
      button: "bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] hover:from-[#8b65e6] hover:to-[#7f5bd1] focus:ring-[#9f76ff]/30",
      icon: "ℹ️",
      iconBg: "from-[#9f76ff]/10 to-[#9f76ff]/20"
    },
    success: {
      button: "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 focus:ring-green-300",
      icon: "✅",
      iconBg: "from-green-100 to-green-200"
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      closeOnBackdropClick={!isLoading}
      title={title}
      icon={icon}
    >
      <div className="text-center">
        {/* Icon */}
        <div className={`mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-br ${variantStyles[variant].iconBg} mb-4`}>
          <span className="text-2xl">{variantStyles[variant].icon}</span>
        </div>

        {/* Title - Only show if no icon in header */}
        {title && !icon && (
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {title}
          </h3>
        )}

        {/* Message */}
        <p className="text-gray-600 mb-6 leading-relaxed">
          {message}
        </p>

        {/* Actions */}
        <div className="flex gap-3 justify-center">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="
              px-6 py-2.5 text-gray-600 hover:text-gray-800 
              hover:bg-gray-100 rounded-xl font-medium
              transition-all duration-200 ease-out
              focus:outline-none focus:ring-2 focus:ring-gray-200 focus:ring-offset-2
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`
              px-6 py-2.5 text-white font-medium rounded-xl
              transition-all duration-200 ease-out transform hover:scale-105 active:scale-95
              focus:outline-none focus:ring-2 focus:ring-offset-2
              disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
              shadow-lg hover:shadow-xl
              ${variantStyles[variant].button}
            `}
          >
            {isLoading ? (
              <div className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </div>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

/**
 * InputModal - A specialized input modal with purple theme
 */
export const InputModal = ({
  isOpen,
  onClose,
  onSubmit,
  title,
  placeholder,
  submitText = "Submit",
  cancelText = "Cancel",
  value,
  onChange,
  isLoading = false,
  description,
  icon
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      closeOnBackdropClick={!isLoading}
      icon={icon}
    >
      <form onSubmit={handleSubmit}>
        {description && (
          <p className="text-gray-600 text-sm mb-4">
            {description}
          </p>
        )}
        
        <div className="mb-6">
          <input
            type="text"
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            disabled={isLoading}
            className="
              w-full px-4 py-3 border border-gray-200 rounded-xl
              focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]
              transition-all duration-200 ease-out
              disabled:opacity-50 disabled:cursor-not-allowed
              bg-gray-50/50 focus:bg-white
              text-gray-900 placeholder-gray-400
            "
            autoFocus
          />
        </div>

        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="
              px-6 py-2.5 text-gray-600 hover:text-gray-800 
              hover:bg-gray-100 rounded-xl font-medium
              transition-all duration-200 ease-out
              focus:outline-none focus:ring-2 focus:ring-gray-200 focus:ring-offset-2
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            {cancelText}
          </button>
          <button
            type="submit"
            disabled={!value?.trim() || isLoading}
            className="
              px-6 py-2.5 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] 
              hover:from-[#8b65e6] hover:to-[#7f5bd1] text-white font-medium rounded-xl
              transition-all duration-200 ease-out transform hover:scale-105 active:scale-95
              focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:ring-offset-2
              disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
              shadow-lg hover:shadow-xl
            "
          >
            {isLoading ? (
              <div className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating...
              </div>
            ) : (
              submitText
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default Modal;
