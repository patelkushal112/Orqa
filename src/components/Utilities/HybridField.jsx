/**
 * HybridField.jsx
 *
 * Advanced Google Docs-like rich editor with structured document model:
 * - Seamless text, math equations, and image integration
 * - Custom rendering engine with precise cursor control
 * - Inline toolbar for content insertion
 * - Drag and drop support for reordering elements
 * - Real-time collaborative editing ready
 *
 * Architecture:
 * - Document model: Tree structure similar to Google Docs
 * - Custom renderer: Controls every aspect of display and input
 * - Element types: text runs, math objects, image objects, paragraphs
 * - Serialization: Compatible with existing $...$ and [[GRAPH:...]] format
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import 'mathlive';
import { createEditor, Editor, Element as SlateElement, Node, Text, Transforms, Range, Point, Path } from 'slate';
import { Slate, Editable, withReact, ReactEditor, useSlateStatic, useSlate } from 'slate-react';
import { withHistory } from 'slate-history';
import { BsPlus, BsImage, BsCalculator, BsGripVertical, BsArrowLeft, BsArrowRight, BsGraphUp, BsTable } from 'react-icons/bs';

// Configuration constants
const IMAGE_DISPLAY_SIZE = 150; // px 
const IMAGE_CAPTURE_WIDTH = 600; // px
const IMAGE_CAPTURE_HEIGHT = 600; // px
const TOOLBAR_OFFSET = 10; // px from cursor
const ELEMENT_SPACING = 4; // px between inline elements

// Enhanced Math Element with Google Docs-like behavior
const MathElement = ({ attributes, children, element }) => {
  const editor = useSlateStatic();
  const path = ReactEditor.findPath(editor, element);
  const [isSelected, setIsSelected] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const mathFieldRef = useRef(null);

  const handleMathInput = useCallback((ev) => {
    const target = ev.currentTarget;
    const latex = target.value ?? '';
    Transforms.setNodes(editor, { latex }, { at: path });
  }, [editor, path]);

  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    setIsSelected(true);
    // Focus the math field for editing
    if (mathFieldRef.current) {
      mathFieldRef.current.focus();
    }
  }, []);

  const handleDragStart = useCallback((e) => {
    setIsDragging(true);
    e.dataTransfer.setData('text/plain', `$${element.latex || ''}$`);
  }, [element.latex]);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    const handleClickOutside = () => setIsSelected(false);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <span 
      {...attributes} 
      contentEditable={false} 
      className={`inline-flex items-center mx-1 rounded-md transition-all duration-200 ${
        isSelected ? 'bg-blue-100 ring-2 ring-blue-400' : 'hover:bg-gray-100'
      } ${isDragging ? 'opacity-50' : ''}`}
      style={{ position: 'relative' }}
      onMouseDown={handleMouseDown}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {/* Drag handle */}
      <span className="absolute -left-6 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 cursor-move">
        <BsGripVertical size={12} className="text-gray-400" />
      </span>
      
      <math-field
        ref={mathFieldRef}
        className="math-element"
        style={{ 
          padding: '4px 6px',
          borderRadius: '4px',
          border: isSelected ? '2px solid #3B82F6' : '1px solid transparent',
          background: 'transparent'
        }}
        value={element.latex || ''}
        onInput={handleMathInput}
        onKeyDown={(e) => {
          if (e.key === 'Backspace' || e.key === 'Delete') {
            e.stopPropagation();
          }
          if (e.key === 'Escape') {
            e.preventDefault();
            setIsSelected(false);
            // Move cursor after the math element
            try {
              const nextPoint = Editor.after(editor, path);
              if (nextPoint) {
                Transforms.select(editor, nextPoint);
                ReactEditor.focus(editor);
              } else {
                // If no next point, try to move to end of current paragraph
                const parentPath = Path.parent(path);
                const endPoint = Editor.end(editor, parentPath);
                Transforms.select(editor, endPoint);
                ReactEditor.focus(editor);
              }
            } catch (error) {
              console.warn('Error moving cursor after math element:', error);
              ReactEditor.focus(editor);
            }
          }
        }}
        onContextMenu={(e) => {
          // Allow native MathLive context menu
          e.stopPropagation();
        }}
        onFocus={() => setIsSelected(true)}
      />
      {children}
    </span>
  );
};

// Enhanced Image Element with Google Docs-like behavior (handles both graph and custom images)
const ImageElement = ({ attributes, children, element, dragState, onDragStart, onDragEnd, onDragOver, onDrop }) => {
  const editor = useSlateStatic();
  const path = ReactEditor.findPath(editor, element);
  const [isSelected, setIsSelected] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [size, setSize] = useState(element.size || IMAGE_DISPLAY_SIZE);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleMouseDown = useCallback((e) => {
    // Don't prevent default to allow drag to start
    setIsSelected(true);
  }, []);

  const handleDragStart = useCallback((e) => {
    e.stopPropagation(); // Prevent event bubbling
    onDragStart(e, path);
  }, [onDragStart, path]);

  const handleDragEnd = useCallback((e) => {
    onDragEnd();
  }, [onDragEnd]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
    onDragOver(e);
  }, [onDragOver]);

  const handleDragLeave = useCallback((e) => {
    // Only set drag over to false if we're actually leaving the element
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragOver(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    onDrop(e, path);
  }, [onDrop, path]);

  const handleResize = useCallback((e) => {
    if (!isResizing) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const newSize = Math.max(100, Math.min(500, e.clientX - rect.left));
    setSize(newSize);
    Transforms.setNodes(editor, { size: newSize }, { at: path });
  }, [isResizing, editor, path]);

  useEffect(() => {
    const handleClickOutside = () => setIsSelected(false);
    const handleMouseUp = () => setIsResizing(false);
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const imageAlt = element.imageType === 'custom' ? 'Custom Image' : 'Graph Image';

  const isBeingDragged = dragState.isDragging && dragState.draggedPath && Path.equals(dragState.draggedPath, path);
  const isDropTarget = dragState.isDragging && dragState.draggedPath && !Path.equals(dragState.draggedPath, path);

  return (
    <span 
      {...attributes} 
      contentEditable={false} 
      className={`inline-flex items-center mx-1 rounded-md transition-all duration-200 group ${
        isSelected ? 'bg-blue-100 ring-2 ring-blue-400' : 'hover:bg-gray-100'
      } ${isBeingDragged ? 'opacity-50' : ''} ${
        isDragOver && isDropTarget ? 'ring-2 ring-green-400 bg-green-50' : ''
      }`}
      style={{ position: 'relative' }}
      onMouseDown={handleMouseDown}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag handle */}
      <span 
        className="absolute -left-6 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 cursor-move"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <BsGripVertical size={12} className="text-gray-400" />
      </span>
      
      <span className="relative inline-block" style={{ width: `${size}px`, height: `${size}px` }}>
        <img
          src={element.url}
          alt={imageAlt}
          className="w-full h-full object-contain rounded-lg"
          style={{ 
            border: isSelected ? '2px solid #3B82F6' : '1px solid #E5E7EB',
            cursor: 'pointer'
          }}
          onMouseMove={isResizing ? handleResize : undefined}
          draggable={false}
        />
        
        {/* Resize handle */}
        {isSelected && (
          <span 
            className="absolute bottom-0 right-0 w-3 h-3 bg-blue-500 cursor-se-resize rounded-tl-md inline-block"
            onMouseDown={(e) => {
              e.preventDefault();
              setIsResizing(true);
            }}
          />
        )}
      </span>
      {children}
    </span>
  );
};

// Table Cell Component with HybridField
const TableCell = ({ cellContent, onContentChange, isActive, onClick, desmosCalculatorRef }) => {
  const handleContentChange = useCallback((newContent) => {
    onContentChange(newContent);
  }, [onContentChange]);

  return (
    <div 
      className={`w-full h-full cursor-text p-1 min-h-[24px] text-sm ${
        isActive ? 'bg-blue-50 ring-1 ring-blue-300' : ''
      }`}
      onClick={onClick}
      style={{ 
        display: 'flex',
        alignItems: 'center',
        minHeight: '32px'
      }}
    >
      <div style={{ width: '100%', minHeight: '24px' }}>
        <HybridField
          value={cellContent || ''}
          onChange={handleContentChange}
          desmosCalculatorRef={desmosCalculatorRef}
          isTableCell={true}
        />
      </div>
    </div>
  );
};

// Table Element with hybrid field cells
const TableElement = ({ attributes, children, element, desmosCalculatorRef }) => {
  const editor = useSlateStatic();
  const path = ReactEditor.findPath(editor, element);
  const [isSelected, setIsSelected] = useState(false);
  const [activeCell, setActiveCell] = useState(null);

  const handleTableMouseDown = useCallback((e) => {
    // Only select the table if clicking on the table container itself, not on cells
    if (e.target === e.currentTarget || e.target.closest('table') === null) {
      setIsSelected(true);
      setActiveCell(null);
    }
  }, []);

  const handleCellClick = useCallback((e, rowIndex, colIndex) => {
    e.stopPropagation();
    e.preventDefault();
    setActiveCell(`${rowIndex}-${colIndex}`);
    setIsSelected(false);
  }, []);

  const handleCellContentChange = useCallback((rowIndex, colIndex, newContent) => {
    const newTableData = element.tableData.map((row, rIndex) => {
      if (rIndex === rowIndex) {
        return row.map((cell, cIndex) => {
          if (cIndex === colIndex) {
            return newContent;
          }
          return cell;
        });
      }
      return [...row];
    });
    
    // Update the table node with new data
    Transforms.setNodes(editor, { 
      ...element,
      tableData: newTableData 
    }, { at: path });
    
    // Force a re-render to ensure changes are saved
    editor.onChange();
  }, [editor, path, element]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      // Check if click is outside the table
      if (!e.target.closest('[data-table-element]')) {
        setIsSelected(false);
        setActiveCell(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const { rows = 2, cols = 2, tableData = [] } = element;
  
  // Initialize table data if empty
  const data = tableData.length > 0 ? tableData : 
    Array(rows).fill().map(() => Array(cols).fill(''));

  return (
    <div 
      {...attributes} 
      contentEditable={false} 
      data-table-element
      className={`inline-block mx-1 my-2 rounded-md transition-all duration-200 ${
        isSelected ? 'bg-blue-50 ring-2 ring-blue-400' : 'hover:bg-gray-50'
      }`}
      style={{ position: 'relative' }}
      onMouseDown={handleTableMouseDown}
    >
      <table className="border-collapse border border-gray-300 min-w-[200px]">
        <tbody>
          {data.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, colIndex) => {
                const cellKey = `${rowIndex}-${colIndex}`;
                const isActive = activeCell === cellKey;
                
                return (
                  <td 
                    key={colIndex}
                    className="border border-gray-300 p-1 min-w-[80px] min-h-[30px] relative"
                  >
                    <TableCell
                      cellContent={cell}
                      onContentChange={(newContent) => handleCellContentChange(rowIndex, colIndex, newContent)}
                      isActive={isActive}
                      onClick={(e) => handleCellClick(e, rowIndex, colIndex)}
                      desmosCalculatorRef={desmosCalculatorRef}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {children}
    </div>
  );
};

const DefaultElement = (props) => {
  return <p {...props.attributes}>{props.children}</p>;
};

// Enhanced editor with Google Docs-like behavior
const withInlineMathAndImages = (editor) => {
  const { isInline, isVoid, insertBreak, deleteBackward, deleteForward, normalizeNode } = editor;
  
  editor.isInline = (element) => (element.type === 'math' || element.type === 'image' || element.type === 'table') || isInline(element);
  editor.isVoid = (element) => (element.type === 'math' || element.type === 'image' || element.type === 'table') || isVoid(element);
  
  // Enhanced normalization to ensure document structure integrity
  editor.normalizeNode = (entry) => {
    const [node, path] = entry;
    
    // Ensure paragraphs always have at least one text node
    if (SlateElement.isElement(node) && node.type === 'paragraph') {
      if (node.children.length === 0) {
        Transforms.insertNodes(editor, { text: '' }, { at: [...path, 0] });
        return;
      }
      
      // Ensure void elements have proper text children
      for (const [child, childPath] of Node.children(editor, path)) {
        if (SlateElement.isElement(child) && (child.type === 'math' || child.type === 'image' || child.type === 'table')) {
          if (child.children.length === 0 || !Text.isText(child.children[0])) {
            Transforms.insertNodes(editor, { text: '' }, { at: [...childPath, 0] });
            return;
          }
        }
      }
    }
    
    normalizeNode(entry);
  };
  
  // Enhanced break insertion (Enter key behavior)
  editor.insertBreak = () => {
    const { selection } = editor;
    
    if (selection && Range.isCollapsed(selection)) {
      try {
        // Check if we're inside a math, image, or table element
        const [match] = Editor.nodes(editor, {
          match: n => !Text.isText(n) && (n.type === 'math' || n.type === 'image' || n.type === 'table'),
        });
        
        if (match) {
          // Insert a new paragraph after the current one
          const [, path] = match;
          const paragraphPath = Path.parent(path);
          Transforms.insertNodes(editor, {
            type: 'paragraph',
            children: [{ text: '' }]
          }, { at: Path.next(paragraphPath) });
          Transforms.select(editor, Editor.start(editor, Path.next(paragraphPath)));
          return;
        }

        // General case: Split current paragraph at cursor position
        const [currentNode, currentPath] = Editor.node(editor, selection);
        
        if (Text.isText(currentNode)) {
          const paragraphPath = Path.parent(currentPath);
          const textOffset = selection.anchor.offset;
          
          // Use Editor.withoutNormalizing to ensure atomic operation
          Editor.withoutNormalizing(editor, () => {
            // Split the text node at the cursor position
            Transforms.splitNodes(editor, {
              match: n => Text.isText(n),
              at: selection,
            });
            
            // Get the current paragraph after the split
            const [paragraph] = Editor.node(editor, paragraphPath);
            const paragraphChildren = paragraph.children;
            const textNodeIndex = currentPath[currentPath.length - 1];
            
            // Collect all content that should move to the new paragraph
            const contentToMove = [];
            
            // Add all nodes from the split point onwards (including the split text)
            for (let i = textNodeIndex + 1; i < paragraphChildren.length; i++) {
              const child = paragraphChildren[i];
              contentToMove.push({ ...child });
            }
            
            // Remove all nodes after the split point from the current paragraph
            for (let i = paragraphChildren.length - 1; i > textNodeIndex; i--) {
              Transforms.removeNodes(editor, { at: [...paragraphPath, i] });
            }
            
            // Create new paragraph with content that was moved
            const newParagraph = {
              type: 'paragraph',
              children: contentToMove.length > 0 ? contentToMove : [{ text: '' }]
            };
            
            // Insert new paragraph after current one
            Transforms.insertNodes(editor, newParagraph, { at: Path.next(paragraphPath) });
          });
          
          // Move cursor to start of new paragraph
          const newParagraphPath = Path.next(paragraphPath);
          Transforms.select(editor, Editor.start(editor, newParagraphPath));
          
          return;
        }
      } catch (error) {
        console.warn('Error in insertBreak:', error);
      }
    }
    insertBreak();
  };
  
  // Enhanced backspace behavior
  editor.deleteBackward = (...args) => {
    const { selection } = editor;
    
    if (selection && Range.isCollapsed(selection)) {
      try {
        const [match] = Editor.nodes(editor, {
          match: n => !Text.isText(n) && (n.type === 'math' || n.type === 'image' || n.type === 'table'),
          at: selection
        });
        
        if (match) {
          const [, path] = match;
          Transforms.removeNodes(editor, { at: path });
          return;
        }
      } catch (error) {
        console.warn('Error in deleteBackward:', error);
      }
    }
    
    deleteBackward(...args);
  };
  
  // Enhanced forward delete behavior
  editor.deleteForward = (...args) => {
    const { selection } = editor;
    
    if (selection && Range.isCollapsed(selection)) {
      try {
        const [match] = Editor.nodes(editor, {
          match: n => !Text.isText(n) && (n.type === 'math' || n.type === 'image' || n.type === 'table'),
          at: selection
        });
        
        if (match) {
          const [, path] = match;
          Transforms.removeNodes(editor, { at: path });
          return;
        }
      } catch (error) {
        console.warn('Error in deleteForward:', error);
      }
    }
    
    deleteForward(...args);
  };
  
  return editor;
};

const deserializeStringToNodes = (content) => {
  try {
    const text = typeof content === 'string' ? content : String(content ?? '');
    if (!text || text.length === 0) {
      return [{ type: 'paragraph', children: [{ text: '' }] }];
    }
    
    // Split by paragraphs first, then process each paragraph
    const paragraphs = text.split('\n').map(paragraph => {
      if (!paragraph.trim()) {
        return { type: 'paragraph', children: [{ text: '' }] };
      }
      
      // Parse table elements with proper JSON handling
      const parts = [];
      let remaining = paragraph;
      
      while (remaining.length > 0) {
        // Check for table element first (most complex)
        if (remaining.startsWith('[[TABLE:')) {
          // Find the matching closing brackets for the JSON object
          let braceCount = 0;
          let foundStart = false;
          let endIndex = -1;
          
          // Find the start of the JSON object (after "[[TABLE:")
          for (let i = 8; i < remaining.length; i++) {
            if (remaining[i] === '{') {
              foundStart = true;
              braceCount = 1;
              break;
            }
          }
          
          if (foundStart) {
            // Count braces to find the end (start from position after the opening brace)
            for (let i = 9; i < remaining.length; i++) {
              if (remaining[i] === '{') {
                braceCount++;
              } else if (remaining[i] === '}') {
                braceCount--;
                
                if (braceCount === 0 && remaining.slice(i, i+3) === '}]]') {
                  endIndex = i + 3;
                  break;
                }
              }
            }
          }
          
          if (endIndex > 0) {
            parts.push(remaining.slice(0, endIndex));
            remaining = remaining.slice(endIndex);
            continue;
          }
        }
        
        // Check for other elements
        const mathMatch = remaining.match(/^\$.*?\$/);
        const graphMatch = remaining.match(/^\[\[GRAPH:[^\]]*\]\]/);
        const imageMatch = remaining.match(/^\[\[IMAGE:[^\]]*\]\]/);
        
        if (mathMatch) {
          parts.push(mathMatch[0]);
          remaining = remaining.slice(mathMatch[0].length);
        } else if (graphMatch) {
          parts.push(graphMatch[0]);
          remaining = remaining.slice(graphMatch[0].length);
        } else if (imageMatch) {
          parts.push(imageMatch[0]);
          remaining = remaining.slice(imageMatch[0].length);
        } else {
          parts.push(remaining[0]);
          remaining = remaining.slice(1);
        }
      }
      const children = [];
      
      parts.forEach((part) => {
        if (part.startsWith('$') && part.endsWith('$')) {
          const latex = part.slice(1, -1);
          children.push({ type: 'math', latex, children: [{ text: '' }] });
        } else if (part.startsWith('[[GRAPH:') && part.endsWith(']]')) {
          const url = part.slice(8, -2);
          children.push({ type: 'image', url, imageType: 'graph', children: [{ text: '' }] });
        } else if (part.startsWith('[[IMAGE:') && part.endsWith(']]')) {
          const url = part.slice(8, -2);
          children.push({ type: 'image', url, imageType: 'custom', children: [{ text: '' }] });
        } else if (part.startsWith('[[TABLE:') && part.endsWith(']]')) {
          try {
            const tableData = part.slice(8, -2);
            const parsed = JSON.parse(tableData);
            children.push({ 
              type: 'table', 
              rows: parsed.rows || 2, 
              cols: parsed.cols || 2, 
              tableData: parsed.tableData || [],
              children: [{ text: '' }] 
            });
          } catch (e) {
            console.warn('❌ Error parsing table data:', e, 'Raw data:', part);
            children.push({ 
              type: 'table', 
              rows: 2, 
              cols: 2, 
              tableData: [],
              children: [{ text: '' }] 
            });
          }
        } else if (part.length > 0) {
          children.push({ text: part });
        }
      });
      
      if (children.length === 0) {
        children.push({ text: '' });
      }
      
      return { type: 'paragraph', children };
    });
    
    return paragraphs.length > 0 ? paragraphs : [{ type: 'paragraph', children: [{ text: '' }] }];
  } catch (e) {
    console.warn('Error deserializing content:', e);
    return [{ type: 'paragraph', children: [{ text: '' }] }];
  }
};

const serializeNodesToString = (nodes) => {
  try {
    const children = Array.isArray(nodes) ? nodes : [];
    const paragraphs = [];
    
    for (const paragraph of children) {
      if (SlateElement.isElement(paragraph) && paragraph.type === 'paragraph') {
        const parts = [];
        for (const entry of Node.nodes(paragraph)) {
          const [n] = entry;
          if (Text.isText(n)) {
            parts.push(n.text);
          } else if (!Text.isText(n) && n.type === 'math') {
            parts.push(`$${n.latex || ''}$`);
          } else if (!Text.isText(n) && n.type === 'image') {
            // Use appropriate format based on image type
            const format = n.imageType === 'custom' ? 'IMAGE' : 'GRAPH';
            parts.push(`[[${format}:${n.url}]]`);
          } else if (!Text.isText(n) && n.type === 'table') {
            // Serialize table data
            const tableData = JSON.stringify({
              rows: n.rows || 2,
              cols: n.cols || 2,
              tableData: n.tableData || []
            });
            parts.push(`[[TABLE:${tableData}]]`);
          }
        }
        paragraphs.push(parts.join(''));
      }
    }
    
    return paragraphs.join('\n');
  } catch (e) {
    console.warn('Error serializing nodes:', e);
    return '';
  }
};

// Table Dimension Selection Modal with Visual Grid
const TableModal = ({ x, y, onInsertTable, onClose }) => {
  const modalRef = useRef(null);
  const [selectedRows, setSelectedRows] = useState(2);
  const [selectedCols, setSelectedCols] = useState(2);
  const [isSelecting, setIsSelecting] = useState(false);
  const [position, setPosition] = useState({ top: y - 150, left: x - 120 });

  const maxRows = 10;
  const maxCols = 10;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const handleGridClick = (rows, cols) => {
    setSelectedRows(rows);
    setSelectedCols(cols);
  };

  const handleMouseDown = (rows, cols) => {
    setIsSelecting(true);
    setSelectedRows(rows);
    setSelectedCols(cols);
  };

  const handleMouseEnter = (rows, cols) => {
    if (isSelecting) {
      setSelectedRows(rows);
      setSelectedCols(cols);
    }
  };

  const handleMouseUp = () => {
    setIsSelecting(false);
  };

  const handleSubmit = () => {
    onInsertTable(selectedRows, selectedCols);
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsSelecting(false);
    };
    
    document.addEventListener('mouseup', handleGlobalMouseUp);
    return () => document.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  // Calculate optimal position to keep modal fully visible
  useEffect(() => {
    if (modalRef.current) {
      const rect = modalRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      let newLeft = x - 120; // Center the modal (240px wide)
      let newTop = y - 150; // Position above cursor
      
      // Adjust if modal would go off the right edge
      if (newLeft + rect.width > viewportWidth) {
        newLeft = viewportWidth - rect.width - 10;
      }
      
      // Adjust if modal would go off the left edge
      if (newLeft < 10) {
        newLeft = 10;
      }
      
      // Adjust if modal would go off the top edge
      if (newTop < 10) {
        newTop = y + 20; // Show below cursor instead
      }
      
      // Adjust if modal would go off the bottom edge
      if (newTop + rect.height > viewportHeight) {
        newTop = y - rect.height - 10; // Show above cursor
      }
      
      setPosition({ top: newTop, left: newLeft });
    }
  }, [x, y]);

  return createPortal(
    <div
      ref={modalRef}
      className="fixed bg-white shadow-xl rounded-lg border border-gray-200 p-4 z-50 animate-fadeIn"
      style={{ 
        top: `${position.top}px`, 
        left: `${position.left}px`,
        minWidth: '240px'
      }}
    >
      <h3 className="text-sm font-medium text-gray-900 mb-3">Insert Table</h3>
      
      {/* Visual Grid Selector */}
      <div className="mb-4">
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${maxCols}, 1fr)` }}>
          {Array.from({ length: maxRows }, (_, rowIndex) =>
            Array.from({ length: maxCols }, (_, colIndex) => {
              const rows = rowIndex + 1;
              const cols = colIndex + 1;
              const isSelected = rows <= selectedRows && cols <= selectedCols;
              
              return (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={`w-6 h-6 border border-gray-300 cursor-pointer transition-colors ${
                    isSelected 
                      ? 'bg-blue-500 border-blue-600' 
                      : 'bg-white hover:bg-blue-100 hover:border-blue-300'
                  }`}
                  onMouseDown={() => handleMouseDown(rows, cols)}
                  onMouseEnter={() => handleMouseEnter(rows, cols)}
                  onMouseUp={handleMouseUp}
                  onClick={() => handleGridClick(rows, cols)}
                  title={`${rows} × ${cols} table`}
                />
              );
            })
          )}
        </div>
        
        {/* Selection Info */}
        <div className="mt-2 text-xs text-gray-600 text-center">
          {selectedRows} × {selectedCols} table
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleSubmit}
          className="flex-1 px-3 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
        >
          Insert
        </button>
        <button
          onClick={onClose}
          className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300"
        >
          Cancel
        </button>
      </div>
    </div>,
    document.body
  );
};

// Enhanced Inline Toolbar (Google Docs style) - Vertical Layout
const InlineToolbar = ({ x, y, onInsertMath, onInsertGraph, onInsertCustomImage, onInsertTable, onClose }) => {
  const toolbarRef = useRef(null);
  const [position, setPosition] = useState({ top: y - 50, left: x - 75 });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  useEffect(() => {
    if (toolbarRef.current) {
      const rect = toolbarRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      let newLeft = x - 30; // Center the vertical toolbar (now ~60px wide)
      let newTop = y - 100; // Position above cursor for vertical layout
      
      // Adjust if toolbar would go off the right edge
      if (newLeft + rect.width > viewportWidth) {
        newLeft = viewportWidth - rect.width - 10;
      }
      
      // Adjust if toolbar would go off the left edge
      if (newLeft < 10) {
        newLeft = 10;
      }
      
      // Adjust if toolbar would go off the top edge
      if (newTop < 10) {
        newTop = y + 20; // Show below cursor instead
      }
      
      // Adjust if toolbar would go off the bottom edge
      if (newTop + rect.height > viewportHeight) {
        newTop = y - rect.height - 10; // Show above cursor
      }
      
      setPosition({ top: newTop, left: newLeft });
    }
  }, [x, y]);

  return createPortal(
    <div
      ref={toolbarRef}
      className="fixed flex flex-col items-center bg-white shadow-xl rounded-lg border border-gray-200 p-1 z-50 animate-fadeIn"
      style={{ 
        top: `${position.top}px`, 
        left: `${position.left}px`
      }}
    >
      <button 
        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors w-full"
        onClick={onInsertMath}
        title="Insert Math Equation"
      >
        <BsCalculator size={16} />
        <span>Math</span>
      </button>
      <div className="w-6 h-px bg-gray-200 my-1" />
      <button 
        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors w-full"
        onClick={onInsertGraph}
        title="Insert Graph Image"
      >
        <BsGraphUp size={16} />
        <span>Graph</span>
      </button>
      <div className="w-6 h-px bg-gray-200 my-1" />
      <button 
        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors w-full"
        onClick={onInsertCustomImage}
        title="Insert Custom Image"
      >
        <BsImage size={16} />
        <span>Image</span>
      </button>
      <div className="w-6 h-px bg-gray-200 my-1" />
      <button 
        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors w-full"
        onClick={onInsertTable}
        title="Insert Table"
      >
        <BsTable size={16} />
        <span>Table</span>
      </button>
    </div>,
    document.body
  );
};

// Floating Plus Button for content insertion
const FloatingPlusButton = ({ x, y, onShowToolbar }) => {
  return createPortal(
    <button
      className="fixed w-8 h-8 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg z-40 transition-all duration-200 hover:scale-110"
      style={{ top: `${y}px`, left: `${x - 40}px` }}
      onClick={onShowToolbar}
      title="Insert content"
    >
      <BsPlus size={18} />
    </button>,
    document.body
  );
};

// Navigation Helper for moving between elements
const NavigationHelper = () => {
  const editor = useSlate();
  
  const navigateToNextElement = useCallback(() => {
    try {
      const { selection } = editor;
      if (!selection) return;
      
      const [nextNode] = Editor.nodes(editor, {
        at: Editor.after(editor, selection) || Editor.end(editor, []),
        match: n => !Text.isText(n) && (n.type === 'math' || n.type === 'image'),
      });
      
      if (nextNode) {
        const [, path] = nextNode;
        const point = Editor.start(editor, path);
        Transforms.select(editor, point);
      }
    } catch (error) {
      console.warn('Error navigating to next element:', error);
    }
  }, [editor]);
  
  const navigateToPrevElement = useCallback(() => {
    try {
      const { selection } = editor;
      if (!selection) return;
      
      const [prevNode] = Editor.nodes(editor, {
        at: Editor.before(editor, selection) || Editor.start(editor, []),
        match: n => !Text.isText(n) && (n.type === 'math' || n.type === 'image'),
        reverse: true,
      });
      
      if (prevNode) {
        const [, path] = prevNode;
        const point = Editor.end(editor, path);
        Transforms.select(editor, point);
      }
    } catch (error) {
      console.warn('Error navigating to previous element:', error);
    }
  }, [editor]);
  
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key === 'ArrowRight') {
        e.preventDefault();
        navigateToNextElement();
      }
      if (e.ctrlKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateToPrevElement();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [navigateToNextElement, navigateToPrevElement]);
  
  return null;
};

const HybridField = ({ value = '', onChange, desmosCalculatorRef, isTableCell = false }) => {
  const editor = useMemo(() => withInlineMathAndImages(withHistory(withReact(createEditor()))), []);
  const [toolbar, setToolbar] = useState({ show: false, x: 0, y: 0 });
  const [plusButton, setPlusButton] = useState({ show: false, x: 0, y: 0 });
  const [tableModal, setTableModal] = useState({ show: false, x: 0, y: 0 });
  const [isComposing, setIsComposing] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [dragState, setDragState] = useState({ isDragging: false, draggedPath: null, dropTarget: null });
  const editableRef = useRef(null);
  const readOnly = !onChange;

  const [internalValue, setInternalValue] = useState(() => deserializeStringToNodes(value || ''));

  // Sync external value changes into the editor without resetting selection
  useEffect(() => {
    if (!readOnly) return; // avoid cursor jumps while typing
    if (typeof value !== 'string') return;
    
    try {
      const currentSerialized = serializeNodesToString(editor.children);
      if (value !== currentSerialized) {
        const next = deserializeStringToNodes(value);
        
        // Safely replace editor content
        Editor.withoutNormalizing(editor, () => {
          // Clear existing content
          const children = [...editor.children];
          children.forEach((_, index) => {
            if (editor.children.length > 0) {
              try {
                Transforms.removeNodes(editor, { at: [0] });
              } catch (removeError) {
                console.warn('Error removing node:', removeError);
              }
            }
          });
          
          // Insert new content
          try {
            next.forEach((node, index) => {
              Transforms.insertNodes(editor, node, { at: [index] });
            });
          } catch (insertError) {
            console.warn('Error inserting nodes:', insertError);
            // Fallback: ensure at least one paragraph exists
            if (editor.children.length === 0) {
              Transforms.insertNodes(editor, { type: 'paragraph', children: [{ text: '' }] }, { at: [0] });
            }
          }
        });
        
        // Ensure proper normalization
        Editor.normalize(editor, { force: true });
        lastSerializedRef.current = serializeNodesToString(editor.children);
      }
    } catch (error) {
      console.warn('Error syncing external value:', error);
      // Ensure editor has valid content
      if (!editor.children || editor.children.length === 0) {
        try {
          Transforms.insertNodes(editor, { type: 'paragraph', children: [{ text: '' }] }, { at: [0] });
        } catch (fallbackError) {
          console.error('Critical error: Could not restore editor content:', fallbackError);
        }
      }
    }
  }, [value, editor, readOnly]);

  // Enhanced interaction handlers
  const handleMouseMove = useCallback((e) => {
    if (readOnly || isComposing) return;
    
    const rect = editableRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const isNearLeftEdge = e.clientX - rect.left < 60;
    if (isNearLeftEdge) {
      setPlusButton({ show: true, x: rect.left, y: e.clientY });
    } else {
      setPlusButton({ show: false, x: 0, y: 0 });
    }
  }, [readOnly, isComposing]);

  const handleMouseLeave = useCallback(() => {
    setPlusButton({ show: false, x: 0, y: 0 });
  }, []);

  // Helper function to ensure editor is ready for operations
  const ensureEditorReady = useCallback(() => {
    return new Promise((resolve) => {
      // Check if editor has valid structure
      if (!editor.children || editor.children.length === 0) {
        console.warn('Editor has no children, not ready for operations');
        resolve(false);
        return;
      }
      
      // Check if DOM element exists
      if (!editableRef.current) {
        console.warn('Editable ref not available');
        resolve(false);
        return;
      }
      
      try {
        // Try to get DOM node to verify connection
        ReactEditor.toDOMNode(editor, editor.children[0]);
      } catch (error) {
        console.warn('Editor not connected to DOM:', error);
        resolve(false);
        return;
      }
      
      // Focus the DOM element first
      editableRef.current.focus();
      
      setTimeout(() => {
        try {
          // Verify editor is still valid before operations
          if (!editor.children || editor.children.length === 0) {
            resolve(false);
            return;
          }
          
          ReactEditor.focus(editor);
          
          // Ensure we have a valid selection
          if (!editor.selection) {
            try {
              const endPoint = Editor.end(editor, []);
              Transforms.select(editor, endPoint);
            } catch (selectionError) {
              console.warn('Could not set selection:', selectionError);
              // Try to select the start instead
              try {
                const startPoint = Editor.start(editor, []);
                Transforms.select(editor, startPoint);
              } catch (startError) {
                console.warn('Could not set start selection:', startError);
                resolve(false);
                return;
              }
            }
          }
          
          resolve(true);
        } catch (error) {
          console.warn('Error ensuring editor ready:', error);
          resolve(false);
        }
      }, 100); // Increased timeout for better reliability
    });
  }, [editor]);

  const showInlineToolbar = useCallback(async (x, y) => {
    setToolbar({ show: true, x, y });
    setPlusButton({ show: false, x: 0, y: 0 });
    
    // Prepare editor for potential insertions
    try {
      await ensureEditorReady();
    } catch (error) {
      console.warn('Error preparing editor for toolbar:', error);
    }
  }, [ensureEditorReady]);

  useEffect(() => {
    const closeToolbar = () => {
      setToolbar({ show: false, x: 0, y: 0 });
      setPlusButton({ show: false, x: 0, y: 0 });
    };
    document.addEventListener('scroll', closeToolbar, true);
    return () => document.removeEventListener('scroll', closeToolbar, true);
  }, []);

  const insertMath = useCallback(async () => {
    if (readOnly) return;
    
    setToolbar({ show: false, x: 0, y: 0 });
    
    try {
      const isReady = await ensureEditorReady();
      if (!isReady) {
        console.warn('Editor not ready for math insertion');
        return;
      }
      
      const mathNode = { 
        type: 'math', 
        latex: '', 
        children: [{ text: '' }] 
      };
      
      // Insert the math node
      Transforms.insertNodes(editor, mathNode);
      
      // Focus the newly inserted math field after a brief delay
      setTimeout(() => {
        const mathElements = document.querySelectorAll('math-field');
        const lastMathField = mathElements[mathElements.length - 1];
        if (lastMathField) {
          lastMathField.focus();
        }
      }, 100);
    } catch (error) {
      console.error('Error inserting math:', error);
    }
  }, [editor, readOnly, ensureEditorReady]);

  const insertGraph = useCallback(async () => {
    if (readOnly) return;
    
    setToolbar({ show: false, x: 0, y: 0 });
    
    try {
      const calc = desmosCalculatorRef?.current;
      if (!calc) {
        console.warn('Desmos calculator reference not available');
        return;
      }
      
      // Capture screenshot first
      const dataUrl = await calc.captureScreenshot({ 
        mode: 'fit', 
        width: IMAGE_CAPTURE_WIDTH, 
        height: IMAGE_CAPTURE_HEIGHT 
      });
      
      if (dataUrl) {
        const isReady = await ensureEditorReady();
        if (!isReady) {
          console.warn('Editor not ready for image insertion');
          return;
        }
        
        const imageNode = { 
          type: 'image', 
          url: dataUrl, 
          imageType: 'graph',
          size: IMAGE_DISPLAY_SIZE,
          children: [{ text: '' }] 
        };
        
        // Insert the image node
        Transforms.insertNodes(editor, imageNode);
      }
    } catch (err) {
      console.error('Error capturing screenshot:', err);
    }
  }, [editor, desmosCalculatorRef, readOnly, ensureEditorReady]);

  const insertCustomImage = useCallback(async () => {
    if (readOnly) return;
    
    setToolbar({ show: false, x: 0, y: 0 });
    
    // Create file input element
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      try {
        // Convert file to base64
        const reader = new FileReader();
        reader.onload = async (event) => {
          const dataUrl = event.target.result;
          
          const isReady = await ensureEditorReady();
          if (!isReady) {
            console.warn('Editor not ready for image insertion');
            return;
          }
          
          const imageNode = { 
            type: 'image', 
            url: dataUrl, 
            imageType: 'custom',
            size: IMAGE_DISPLAY_SIZE,
            children: [{ text: '' }] 
          };
          
          // Insert the image node
          Transforms.insertNodes(editor, imageNode);
        };
        
        reader.readAsDataURL(file);
      } catch (err) {
        console.error('Error reading image file:', err);
      }
    };
    
    // Trigger file input
    input.click();
  }, [editor, readOnly, ensureEditorReady]);

  const showTableModal = useCallback((x, y) => {
    setTableModal({ show: true, x, y });
    setToolbar({ show: false, x: 0, y: 0 });
  }, []);

  const insertTable = useCallback(async (rows, cols) => {
    if (readOnly) return;
    
    setTableModal({ show: false, x: 0, y: 0 });
    setToolbar({ show: false, x: 0, y: 0 });
    
    try {
      const isReady = await ensureEditorReady();
      if (!isReady) {
        console.warn('Editor not ready for table insertion');
        return;
      }
      
      // Create empty table data
      const tableData = Array(rows).fill().map(() => Array(cols).fill(''));
      
      const tableNode = { 
        type: 'table', 
        rows,
        cols,
        tableData,
        children: [{ text: '' }] 
      };
      
      // Insert the table node
      Transforms.insertNodes(editor, tableNode);
    } catch (error) {
      console.error('Error inserting table:', error);
    }
  }, [editor, readOnly, ensureEditorReady]);

  // Drag and drop handlers for image reordering
  const handleDragStart = useCallback((e, path) => {
    if (readOnly) return;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('application/slate-node', JSON.stringify({ type: 'image', path }));
    setDragState({ isDragging: true, draggedPath: path, dropTarget: null });
  }, [readOnly]);

  const handleDragEnd = useCallback(() => {
    setDragState({ isDragging: false, draggedPath: null, dropTarget: null });
  }, []);

  const handleDragOver = useCallback((e) => {
    if (readOnly || !dragState.isDragging) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, [readOnly, dragState.isDragging]);

  const handleDrop = useCallback(async (e, targetPath) => {
    if (readOnly || !dragState.isDragging) return;
    e.preventDefault();
    
    try {
      const draggedPath = dragState.draggedPath;
      if (!draggedPath || !targetPath) return;
      
      // Don't allow dropping on itself
      if (Path.equals(draggedPath, targetPath)) return;
      
      const isReady = await ensureEditorReady();
      if (!isReady) {
        console.warn('Editor not ready for drag and drop operation');
        return;
      }
      
      // Get the dragged node
      const [draggedNode] = Editor.node(editor, draggedPath);
      if (!draggedNode) return;
      
      // Remove the dragged node first
      Transforms.removeNodes(editor, { at: draggedPath });
      
      // Calculate the new path after removal
      const adjustedTargetPath = Path.isAfter(targetPath, draggedPath) 
        ? Path.previous(targetPath) 
        : targetPath;
      
      // Insert the node at the new position
      Transforms.insertNodes(editor, draggedNode, { at: adjustedTargetPath });
      
    } catch (error) {
      console.error('Error during drag and drop:', error);
    } finally {
      setDragState({ isDragging: false, draggedPath: null, dropTarget: null });
    }
  }, [readOnly, dragState, editor, ensureEditorReady]);

  const renderElement = useCallback((props) => {
    const { element } = props;
    switch (element.type) {
      case 'math':
        return <MathElement {...props} />;
      case 'image':
        return <ImageElement 
          {...props} 
          dragState={dragState}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        />;
      case 'table':
        return <TableElement {...props} desmosCalculatorRef={desmosCalculatorRef} />;
      default:
        return <DefaultElement {...props} />;
    }
  }, [dragState, handleDragStart, handleDragEnd, handleDragOver, handleDrop]);

  // Initialize editor content only once. We'll manually sync when `value` changes.
  const initialEditorValue = useMemo(() => {
    const nodes = deserializeStringToNodes(value || '');
    // Ensure we always have at least one paragraph with text
    if (nodes.length === 0) {
      return [{ type: 'paragraph', children: [{ text: '' }] }];
    }
    return nodes;
  }, []);
  const lastSerializedRef = useRef(serializeNodesToString(initialEditorValue));

  // Ensure editor is properly initialized
  useEffect(() => {
    if (!isInitialized && editor.children && editor.children.length > 0) {
      setIsInitialized(true);
    }
  }, [editor.children, isInitialized]);

  return (
    <div className="flex flex-col font-helvetica text-sm relative">
      <Slate
        editor={editor}
        initialValue={initialEditorValue}
        onChange={(newValue) => {
          // Handle content changes without disrupting cursor position
          if (!readOnly && onChange && isInitialized) {
            try {
              const serialized = serializeNodesToString(newValue);
              if (serialized !== lastSerializedRef.current) {
                lastSerializedRef.current = serialized;
                if (serialized !== value) onChange(serialized);
              }
            } catch (error) {
              console.warn('Error in onChange:', error);
            }
          }
        }}
      >
        <div 
          className="relative group"
          onMouseMove={readOnly ? undefined : handleMouseMove}
          onMouseLeave={readOnly ? undefined : handleMouseLeave}
        >
          <Editable
            ref={editableRef}
            className={
              readOnly 
                ? "p-0 min-h-[16px] bg-transparent border-none leading-tight" 
                : isTableCell 
                  ? "p-1 min-h-[24px] border-none leading-tight" 
                  : "p-2 min-h-[40px] border-none rounded-lg hover:border hover:border-gray-200 focus-within:border focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all duration-200"
            }
            renderElement={renderElement}
            readOnly={readOnly}
            onDragOver={handleDragOver}
            onMouseDown={(e) => {
              // Only prevent propagation if not dragging an image
              const target = e.target;
              const isImageElement = target.closest('[data-slate-void="true"]') || target.closest('span[contenteditable="false"]');
              if (!isImageElement) {
                e.stopPropagation();
              }
            }}
            onContextMenu={(e) => {
              if (!readOnly) {
                // Check if the right-click is inside a math-field
                const target = e.target;
                const mathField = target.closest('math-field');
                
                if (!mathField) {
                  // Only show custom context menu if not inside a math field
                  e.preventDefault();
                  showInlineToolbar(e.clientX, e.clientY);
                }
                // If inside math field, let the native context menu show
              }
            }}
            onKeyDown={(e) => {
              try {
                // Handle Enter key explicitly
                if (e.key === 'Enter') {
                  e.preventDefault();
                  // Manually call insertBreak
                  editor.insertBreak();
                  return;
                }
                
                // Handle special key combinations
                if (e.key === ' ' || e.code === 'Space') {
                  e.stopPropagation();
                }
                
                // Quick math insertion with Ctrl+M
                if (e.ctrlKey && e.key === 'm') {
                  e.preventDefault();
                  insertMath();
                  return;
                }
                
                // Quick graph insertion with Ctrl+G
                if (e.ctrlKey && e.key === 'g') {
                  e.preventDefault();
                  insertGraph();
                  return;
                }
                
                // Quick image insertion with Ctrl+I
                if (e.ctrlKey && e.key === 'i') {
                  e.preventDefault();
                  insertCustomImage();
                  return;
                }
                
                // Quick table insertion with Ctrl+T
                if (e.ctrlKey && e.key === 't') {
                  e.preventDefault();
                  const rect = editableRef.current?.getBoundingClientRect();
                  if (rect) {
                    showTableModal(rect.left + rect.width / 2, rect.top + rect.height / 2);
                  }
                  return;
                }
                
                // Handle backspace on void elements more carefully
                if (e.key === 'Backspace') {
                  const { selection } = editor;
                  if (selection && Range.isCollapsed(selection)) {
                    const [match] = Editor.nodes(editor, {
                      match: n => !Text.isText(n) && (n.type === 'math' || n.type === 'image' || n.type === 'table'),
                      at: selection
                    });
                    
                    if (match) {
                      e.preventDefault();
                      const [, path] = match;
                      Transforms.removeNodes(editor, { at: path });
                      return;
                    }
                  }
                }
              } catch (error) {
                console.warn('Error in onKeyDown:', error);
              }
            }}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
            spellCheck
            autoFocus={false}
          />
          
          {/* Navigation Helper for element-to-element movement */}
          <NavigationHelper />
        </div>
      </Slate>
      
      {/* Inline Toolbar */}
      {toolbar.show && (
        <InlineToolbar
          x={toolbar.x}
          y={toolbar.y}
          onInsertMath={insertMath}
          onInsertGraph={insertGraph}
          onInsertCustomImage={insertCustomImage}
          onInsertTable={(x, y) => showTableModal(x, y)}
          onClose={() => setToolbar({ show: false, x: 0, y: 0 })}
        />
      )}
      
      {/* Table Modal */}
      {tableModal.show && (
        <TableModal
          x={tableModal.x}
          y={tableModal.y}
          onInsertTable={insertTable}
          onClose={() => setTableModal({ show: false, x: 0, y: 0 })}
        />
      )}
    </div>
  );
};

export default HybridField;