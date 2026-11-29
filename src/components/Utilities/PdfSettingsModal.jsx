// src/components/Utilities/PdfSettingsModal.jsx

/**
 * @file PdfSettingsModal.jsx
 * @description A comprehensive modal for configuring PDF generation settings
 */

import React, { useState, useEffect } from 'react';
import { FiX, FiSettings, FiEye, FiEyeOff, FiPlus, FiTrash2, FiFileText, FiUser, FiEdit3, FiFile, FiGrid } from 'react-icons/fi';

const PdfSettingsModal = ({ isOpen, onClose, onSave, currentSettings = {} }) => {
  // Default settings structure
  const defaultSettings = {
    // Header and Title Settings
    showTitle: true,
    customHeader: '',
    
    // Student Information
    showStudentName: true,
    showStudentId: false,
    showDate: false,
    showClass: false,
    customStudentFields: [],
    
    // Layout Settings
    showQuestionNumbers: true,
    questionNumberStyle: 'numeric', // 'numeric', 'alphabetic', 'roman'
    spacing: 'normal', // 'compact', 'normal', 'spacious'
    
    // Image Settings
    imageLayout: 'sideBySide', // 'sideBySide', 'stacked'
    imageSize: 'medium', // 'small', 'medium', 'large'
    
    // Table Settings
    tableSettings: {
      // Row and Column Dimensions
      customRowHeight: 1.5, // Custom row height multiplier
      customColumnWidth: 3.0, // Custom column width in cm
      
      // Text Settings
      textSize: 11, // Font size in points
      
      // Basic styling
      borderStyle: 'thin', // 'none', 'thin', 'thick', 'double'
      showHeaderRow: true, // Show header row styling
    },
    
    // Instructions and Footer
    instructions: '',
    showInstructions: false,
    footer: '',
    showFooter: false,
    
    // Answer Settings removed - not currently functional
    
    // Formatting
    fontSize: 'normal', // 'small', 'normal', 'large'
    margins: 'normal', // 'narrow', 'normal', 'wide'
    showPageNumbers: true, // show page numbers at bottom
  };

  const [settings, setSettings] = useState({ ...defaultSettings, ...currentSettings });
  const [activeTab, setActiveTab] = useState('layout');
  const [showCustomFieldModal, setShowCustomFieldModal] = useState(false);
  const [newFieldName, setNewFieldName] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSettings({ ...defaultSettings, ...currentSettings });
    }
  }, [currentSettings, isOpen]);

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleTableSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      tableSettings: {
        ...prev.tableSettings,
        [key]: value
      }
    }));
  };

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(settings);
      // Small delay to show the "Applying Settings..." feedback
      setTimeout(() => {
        onClose();
        setIsSaving(false);
      }, 500);
    } catch (error) {
      console.error('Error saving PDF settings:', error);
      setIsSaving(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSave();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const addCustomField = () => {
    if (newFieldName && newFieldName.trim()) {
      setSettings(prev => ({
        ...prev,
        customStudentFields: [...prev.customStudentFields, newFieldName.trim()]
      }));
      setNewFieldName('');
      setShowCustomFieldModal(false);
    }
  };

  const handleCustomFieldKeyPress = (e) => {
    if (e.key === 'Enter') {
      addCustomField();
    } else if (e.key === 'Escape') {
      setShowCustomFieldModal(false);
      setNewFieldName('');
    }
  };

  const removeCustomField = (index) => {
    setSettings(prev => ({
      ...prev,
      customStudentFields: prev.customStudentFields.filter((_, i) => i !== index)
    }));
  };

  if (!isOpen) return null;

  const tabs = [
    { id: 'layout', name: 'Layout & Title' },
    { id: 'student', name: 'Student Info' },
    { id: 'formatting', name: 'Formatting' },
    { id: 'content', name: 'Instructions' }
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl w-[650px] max-w-[95vw] h-[90vh] max-h-[800px] shadow-2xl border border-white/20 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 bg-gradient-to-r from-[#9f76ff]/5 to-[#8b65e6]/5 border-b border-gray-100/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-[#9f76ff] to-[#8b65e6] rounded-xl shadow-lg">
              <FiSettings className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">PDF Settings</h2>
              <p className="text-sm text-gray-500 mt-0.5">Customize your document layout and formatting</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all duration-200 group"
          >
            <FiX className="w-5 h-5 text-gray-400 group-hover:text-red-500 transition-colors" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 py-4 bg-gray-50/50">
          <div className="flex bg-gray-100/80 rounded-2xl p-1.5 gap-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3 px-4 text-sm font-medium transition-all duration-300 rounded-xl flex items-center justify-center relative overflow-hidden ${
                  activeTab === tab.id
                    ? 'bg-white text-[#9f76ff] shadow-lg shadow-[#9f76ff]/10 scale-105'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-white/50'
                }`}
              >
                {activeTab === tab.id && (
                  <div className="absolute inset-0 bg-gradient-to-r from-[#9f76ff]/5 to-[#8b65e6]/5 rounded-xl" />
                )}
                <span className="relative z-10 whitespace-nowrap">{tab.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto bg-gradient-to-b from-white/50 to-gray-50/30">
          {/* Layout & Title Tab */}
          {activeTab === 'layout' && (
            <div className="space-y-8">
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-100/50 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] rounded-full"></div>
                  Header & Title
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl border border-gray-100/50 hover:bg-gray-50/80 transition-all duration-200">
                    <label className="text-sm font-medium text-gray-700 cursor-pointer">Show Quiz Title</label>
                    <button
                      onClick={() => handleSettingChange('showTitle', !settings.showTitle)}
                      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 shadow-inner ${
                        settings.showTitle 
                          ? 'bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] shadow-[#9f76ff]/20' 
                          : 'bg-gray-200 hover:bg-gray-300'
                      }`}
                    >
                      <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-lg ${
                        settings.showTitle ? 'translate-x-6 shadow-[#9f76ff]/30' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-3 block">Custom Header</label>
                    <input
                      type="text"
                      value={settings.customHeader}
                      onChange={(e) => handleSettingChange('customHeader', e.target.value)}
                      placeholder="e.g., Math 101 - Final Exam"
                      className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90 placeholder-gray-400"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-100/50 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] rounded-full"></div>
                  Question Settings
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl border border-gray-100/50 hover:bg-gray-50/80 transition-all duration-200">
                    <label className="text-sm font-medium text-gray-700 cursor-pointer">Show Question Numbers</label>
                    <button
                      onClick={() => handleSettingChange('showQuestionNumbers', !settings.showQuestionNumbers)}
                      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 shadow-inner ${
                        settings.showQuestionNumbers 
                          ? 'bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] shadow-[#9f76ff]/20' 
                          : 'bg-gray-200 hover:bg-gray-300'
                      }`}
                    >
                      <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-lg ${
                        settings.showQuestionNumbers ? 'translate-x-6 shadow-[#9f76ff]/30' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>

                  {settings.showQuestionNumbers && (
                    <div className="animate-in slide-in-from-top-2 duration-300">
                      <label className="text-sm font-medium text-gray-700 mb-3 block">Number Style</label>
                      <select
                        value={settings.questionNumberStyle}
                        onChange={(e) => handleSettingChange('questionNumberStyle', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90 cursor-pointer"
                      >
                        <option value="numeric">1, 2, 3...</option>
                        <option value="alphabetic">a, b, c...</option>
                        <option value="roman">i, ii, iii...</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-3 block">Question Spacing</label>
                    <select
                      value={settings.spacing}
                      onChange={(e) => handleSettingChange('spacing', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90 cursor-pointer"
                    >
                      <option value="normal">Normal</option>
                      <option value="spacious">Spacious</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Student Info Tab */}
          {activeTab === 'student' && (
            <div className="space-y-8">
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-100/50 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] rounded-full"></div>
                  Student Information Fields
                </h3>
              
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl border border-gray-100/50 hover:bg-gray-50/80 transition-all duration-200">
                    <label className="text-sm font-medium text-gray-700 cursor-pointer">Student Name</label>
                    <button
                      onClick={() => handleSettingChange('showStudentName', !settings.showStudentName)}
                      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 shadow-inner ${
                        settings.showStudentName 
                          ? 'bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] shadow-[#9f76ff]/20' 
                          : 'bg-gray-200 hover:bg-gray-300'
                      }`}
                    >
                      <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-lg ${
                        settings.showStudentName ? 'translate-x-6 shadow-[#9f76ff]/30' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl border border-gray-100/50 hover:bg-gray-50/80 transition-all duration-200">
                    <label className="text-sm font-medium text-gray-700 cursor-pointer">Student ID</label>
                    <button
                      onClick={() => handleSettingChange('showStudentId', !settings.showStudentId)}
                      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 shadow-inner ${
                        settings.showStudentId 
                          ? 'bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] shadow-[#9f76ff]/20' 
                          : 'bg-gray-200 hover:bg-gray-300'
                      }`}
                    >
                      <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-lg ${
                        settings.showStudentId ? 'translate-x-6 shadow-[#9f76ff]/30' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl border border-gray-100/50 hover:bg-gray-50/80 transition-all duration-200">
                    <label className="text-sm font-medium text-gray-700 cursor-pointer">Date</label>
                    <button
                      onClick={() => handleSettingChange('showDate', !settings.showDate)}
                      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 shadow-inner ${
                        settings.showDate 
                          ? 'bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] shadow-[#9f76ff]/20' 
                          : 'bg-gray-200 hover:bg-gray-300'
                      }`}
                    >
                      <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-lg ${
                        settings.showDate ? 'translate-x-6 shadow-[#9f76ff]/30' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl border border-gray-100/50 hover:bg-gray-50/80 transition-all duration-200">
                    <label className="text-sm font-medium text-gray-700 cursor-pointer">Class/Period</label>
                    <button
                      onClick={() => handleSettingChange('showClass', !settings.showClass)}
                      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 shadow-inner ${
                        settings.showClass 
                          ? 'bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] shadow-[#9f76ff]/20' 
                          : 'bg-gray-200 hover:bg-gray-300'
                      }`}
                    >
                      <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-lg ${
                        settings.showClass ? 'translate-x-6 shadow-[#9f76ff]/30' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-100/50 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <div className="w-2 h-2 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] rounded-full"></div>
                    Custom Fields
                  </h4>
                  <button
                    onClick={() => setShowCustomFieldModal(true)}
                    className="px-4 py-2 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] text-white text-sm rounded-xl hover:shadow-lg hover:shadow-[#9f76ff]/25 transition-all duration-200 flex items-center gap-2 hover:scale-105 active:scale-95"
                  >
                    <FiPlus className="w-4 h-4" />
                    Add Field
                  </button>
                </div>
                
                {settings.customStudentFields.length > 0 && (
                  <div className="space-y-3">
                    {settings.customStudentFields.map((field, index) => (
                      <div key={index} className="flex items-center justify-between bg-gradient-to-r from-gray-50/80 to-gray-100/50 px-4 py-3 rounded-xl border border-gray-100/50 hover:shadow-sm transition-all duration-200">
                        <span className="text-sm font-medium text-gray-700">{field}</span>
                        <button
                          onClick={() => removeCustomField(index)}
                          className="text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-all duration-200 flex items-center gap-1"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Formatting Tab */}
          {activeTab === 'formatting' && (
            <div className="space-y-8">
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-100/50 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] rounded-full"></div>
                  Document Formatting
                </h3>
              
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-3 block">Font Size</label>
                    <select
                      value={settings.fontSize}
                      onChange={(e) => handleSettingChange('fontSize', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90 cursor-pointer"
                    >
                      <option value="small">Small</option>
                      <option value="normal">Normal</option>
                      <option value="large">Large</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-3 block">Page Margins</label>
                    <select
                      value={settings.margins}
                      onChange={(e) => handleSettingChange('margins', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90 cursor-pointer"
                    >
                      <option value="narrow">Narrow (0.5 inch)</option>
                      <option value="normal">Normal (1 inch)</option>
                      <option value="wide">Wide (1.5 inch)</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl border border-gray-100/50 hover:bg-gray-50/80 transition-all duration-200">
                    <label className="text-sm font-medium text-gray-700 cursor-pointer">Show Page Numbers</label>
                    <button
                      onClick={() => handleSettingChange('showPageNumbers', !settings.showPageNumbers)}
                      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 shadow-inner ${
                        settings.showPageNumbers 
                          ? 'bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] shadow-[#9f76ff]/20' 
                          : 'bg-gray-200 hover:bg-gray-300'
                      }`}
                    >
                      <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-lg ${
                        settings.showPageNumbers ? 'translate-x-6 shadow-[#9f76ff]/30' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-100/50 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] rounded-full"></div>
                  Image Settings
                </h3>
                  
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-3 block">Image Layout</label>
                    <select
                      value={settings.imageLayout}
                      onChange={(e) => handleSettingChange('imageLayout', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90 cursor-pointer"
                    >
                      <option value="sideBySide">Side by Side</option>
                      <option value="stacked">Stacked (One Above Another)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-3 block">Image Size</label>
                    <select
                      value={settings.imageSize}
                      onChange={(e) => handleSettingChange('imageSize', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90 cursor-pointer"
                    >
                      <option value="small">Small (3cm)</option>
                      <option value="medium">Medium (4cm)</option>
                      <option value="large">Large (6cm)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Table Settings */}
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-100/50 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] rounded-full"></div>
                  Table Settings
                </h3>
              
                {/* Dimensions */}
                <div className="mb-8">
                  <h4 className="text-md font-semibold text-gray-700 mb-6 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                    Dimensions
                  </h4>
                  <div className="space-y-6">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-3 block">
                        Row Height Multiplier
                        <span className="text-xs text-gray-500 ml-2 font-normal">(1.0 = normal, 1.5 = 50% taller, 2.0 = double height)</span>
                      </label>
                      <input
                        type="number"
                        min="0.5"
                        max="3.0"
                        step="0.1"
                        value={settings.tableSettings.customRowHeight}
                        onChange={(e) => handleTableSettingChange('customRowHeight', parseFloat(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-3 block">
                        Column Width (cm)
                        <span className="text-xs text-gray-500 ml-2 font-normal">(Width of each column in centimeters)</span>
                      </label>
                      <input
                        type="number"
                        min="1.0"
                        max="10.0"
                        step="0.5"
                        value={settings.tableSettings.customColumnWidth}
                        onChange={(e) => handleTableSettingChange('customColumnWidth', parseFloat(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90"
                      />
                    </div>
                  </div>
                </div>

                {/* Text Settings */}
                <div className="mb-8">
                  <h4 className="text-md font-semibold text-gray-700 mb-6 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                    Text Settings
                  </h4>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-3 block">
                      Text Size (points)
                      <span className="text-xs text-gray-500 ml-2 font-normal">(8-16 points recommended)</span>
                    </label>
                    <input
                      type="number"
                      min="8"
                      max="16"
                      step="1"
                      value={settings.tableSettings.textSize}
                      onChange={(e) => handleTableSettingChange('textSize', parseInt(e.target.value))}
                      className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90"
                    />
                  </div>
                </div>

                {/* Basic Styling */}
                <div>
                  <h4 className="text-md font-semibold text-gray-700 mb-6 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                    Basic Styling
                  </h4>
                  <div className="space-y-6">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-3 block">Border Style</label>
                      <select
                        value={settings.tableSettings.borderStyle}
                        onChange={(e) => handleTableSettingChange('borderStyle', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90 cursor-pointer"
                      >
                        <option value="none">No Borders</option>
                        <option value="thin">Thin Borders</option>
                        <option value="thick">Thick Borders</option>
                        <option value="double">Double Borders</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl border border-gray-100/50 hover:bg-gray-50/80 transition-all duration-200">
                      <label className="text-sm font-medium text-gray-700 cursor-pointer">Show Header Row Styling</label>
                      <button
                        onClick={() => handleTableSettingChange('showHeaderRow', !settings.tableSettings.showHeaderRow)}
                        className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 shadow-inner ${
                          settings.tableSettings.showHeaderRow 
                            ? 'bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] shadow-[#9f76ff]/20' 
                            : 'bg-gray-200 hover:bg-gray-300'
                        }`}
                      >
                        <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-lg ${
                          settings.tableSettings.showHeaderRow ? 'translate-x-6 shadow-[#9f76ff]/30' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preview Info */}
              <div className="bg-gradient-to-r from-blue-50/80 to-indigo-50/80 backdrop-blur-sm border border-blue-200/50 rounded-2xl p-6 shadow-sm">
                <h4 className="text-sm font-semibold text-blue-800 mb-4 flex items-center gap-2">
                  <FiEye className="w-4 h-4" />
                  Table Preview
                </h4>
                <div className="text-sm text-blue-700 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                    <span>Row height: <span className="font-medium">{settings.tableSettings.customRowHeight}x</span> normal height</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                    <span>Column width: <span className="font-medium">{settings.tableSettings.customColumnWidth}cm</span> per column</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                    <span>Text size: <span className="font-medium">{settings.tableSettings.textSize}pt</span></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                    <span>Borders: <span className="font-medium">{settings.tableSettings.borderStyle === 'none' ? 'None' : settings.tableSettings.borderStyle}</span></span>
                  </div>
                </div>
              </div>
            </div>
          )}


          {/* Instructions Tab */}
          {activeTab === 'content' && (
            <div className="space-y-8">
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-100/50 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <div className="w-2 h-2 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] rounded-full"></div>
                    Instructions
                  </h3>
                  <button
                    onClick={() => handleSettingChange('showInstructions', !settings.showInstructions)}
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 shadow-inner ${
                      settings.showInstructions 
                        ? 'bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] shadow-[#9f76ff]/20' 
                        : 'bg-gray-200 hover:bg-gray-300'
                    }`}
                  >
                    <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-lg ${
                      settings.showInstructions ? 'translate-x-6 shadow-[#9f76ff]/30' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
                
                {settings.showInstructions && (
                  <div className="animate-in slide-in-from-top-2 duration-300">
                    <textarea
                      value={settings.instructions}
                      onChange={(e) => handleSettingChange('instructions', e.target.value)}
                      placeholder="e.g., Read all questions carefully. Show your work for full credit."
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90 resize-none placeholder-gray-400"
                    />
                  </div>
                )}
              </div>

              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-100/50 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <div className="w-2 h-2 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] rounded-full"></div>
                    Footer
                  </h3>
                  <button
                    onClick={() => handleSettingChange('showFooter', !settings.showFooter)}
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 shadow-inner ${
                      settings.showFooter 
                        ? 'bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] shadow-[#9f76ff]/20' 
                        : 'bg-gray-200 hover:bg-gray-300'
                    }`}
                  >
                    <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-lg ${
                      settings.showFooter ? 'translate-x-6 shadow-[#9f76ff]/30' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
                
                {settings.showFooter && (
                  <div className="animate-in slide-in-from-top-2 duration-300">
                    <textarea
                      value={settings.footer}
                      onChange={(e) => handleSettingChange('footer', e.target.value)}
                      placeholder="e.g., Good luck! Remember to check your answers."
                      rows={2}
                      className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90 resize-none placeholder-gray-400"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Custom Field Modal */}
        {showCustomFieldModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-60 p-4">
            <div className="bg-white/95 backdrop-blur-xl rounded-2xl w-96 max-w-[90vw] shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] rounded-full"></div>
                  Add Custom Field
                </h3>
                <input
                  type="text"
                  value={newFieldName}
                  onChange={(e) => setNewFieldName(e.target.value)}
                  onKeyPress={handleCustomFieldKeyPress}
                  placeholder="e.g., Period, Section, Teacher"
                  className="w-full px-4 py-3 border border-gray-200/50 rounded-xl bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:border-[#9f76ff] transition-all duration-200 hover:bg-white/90 placeholder-gray-400 mb-6"
                  autoFocus
                />
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => {
                      setShowCustomFieldModal(false);
                      setNewFieldName('');
                    }}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100/80 rounded-xl font-medium transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={addCustomField}
                    disabled={!newFieldName.trim()}
                    className={`px-6 py-2 font-medium rounded-xl transition-all duration-200 ${
                      newFieldName.trim()
                        ? 'bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] hover:shadow-lg hover:shadow-[#9f76ff]/25 text-white hover:scale-105 active:scale-95'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Add Field
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex gap-4 justify-end p-6 bg-gradient-to-r from-gray-50/50 to-gray-100/30 border-t border-gray-100/50 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-3 text-gray-600 hover:text-gray-800 hover:bg-white/80 rounded-xl font-medium transition-all duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-gray-200 focus:ring-offset-2 border border-gray-200/50 backdrop-blur-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`px-8 py-3 font-semibold rounded-xl transition-all duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/50 focus:ring-offset-2 ${isSaving 
                ? 'bg-gradient-to-r from-[#9f76ff]/60 to-[#8b65e6]/60 cursor-not-allowed text-white shadow-lg' 
                : 'bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] hover:shadow-xl hover:shadow-[#9f76ff]/30 text-white transform hover:scale-105 active:scale-95'
              }`}
          >
            {isSaving ? (
              <div className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Applying Settings...</span>
              </div>
            ) : (
              'Save Settings'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PdfSettingsModal;
