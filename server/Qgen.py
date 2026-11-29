import latex2mathml.converter
import mathml2omml
from docx import Document
from docx.shared import RGBColor, Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from lxml import etree 
import re
import json
import sys
import base64
import io
import os
from PIL import Image

# --- Table Processing Functions ---

def process_tables_in_text(text, image_map, temp_dir):
    """Process table placeholders in text using robust parsing like PDF controller"""
    import re
    
    tables_found = []
    processed_text = text
    
    # Use the same robust parsing approach as PDF controller
    search_index = 0
    while search_index < len(processed_text):
        table_start = processed_text.find('[[TABLE:', search_index)
        if table_start == -1:
            break
        
        # Find the matching closing brackets using brace counting
        brace_count = 0
        bracket_count = 0
        found_start = False
        end_index = -1
        
        # Find the start of the JSON object (after "[[TABLE:")
        for i in range(table_start + 8, len(processed_text)):
            if processed_text[i] == '{':
                found_start = True
                brace_count = 1
                break
        
        if found_start:
            # Count braces and brackets to find the end
            for i in range(table_start + 9, len(processed_text)):
                if processed_text[i] == '{':
                    brace_count += 1
                elif processed_text[i] == '}':
                    brace_count -= 1
                elif processed_text[i] == '[':
                    bracket_count += 1
                elif processed_text[i] == ']':
                    bracket_count -= 1
                
                # Check if we've found the end of the JSON object
                if (brace_count == 0 and bracket_count >= 0 and 
                    processed_text[i:i+3] == '}]]'):
                    end_index = i + 3
                    break
        
        if end_index > 0:
            full_match = processed_text[table_start:end_index]
            table_data = processed_text[table_start + 8:end_index - 2]  # Remove [[TABLE: and ]]
            
            print(f"Found table match: {full_match}")
            print(f"Extracted table data: {table_data}")
            
            try:
                # Parse the table JSON data
                table_json = json.loads(table_data)
                tables_found.append({
                    'match': full_match,
                    'data': table_json,
                    'position': table_start
                })
                print(f"Successfully parsed table: {table_json}")
            except json.JSONDecodeError as e:
                print(f"Error parsing table data: {e}")
                # Try to create a fallback table
                try:
                    # Extract basic info using regex
                    rows_match = re.search(r'"rows":(\d+)', table_data)
                    cols_match = re.search(r'"cols":(\d+)', table_data)
                    data_match = re.search(r'"tableData":(\[.*?\])', table_data)
                    
                    rows = int(rows_match.group(1)) if rows_match else 2
                    cols = int(cols_match.group(1)) if cols_match else 2
                    data = []
                    
                    if data_match:
                        try:
                            data = json.loads(data_match.group(1))
                        except:
                            data = [[''] * cols for _ in range(rows)]
                    else:
                        data = [[''] * cols for _ in range(rows)]
                    
                    fallback_table = {
                        'rows': rows,
                        'cols': cols,
                        'tableData': data
                    }
                    
                    tables_found.append({
                        'match': full_match,
                        'data': fallback_table,
                        'position': table_start
                    })
                    print(f"Created fallback table: {fallback_table}")
                except Exception as fallback_error:
                    print(f"Failed to create fallback table: {fallback_error}")
            
            search_index = end_index
        else:
            search_index = table_start + 8  # Skip this malformed table
    
    # Remove table placeholders from text
    for table_info in tables_found:
        processed_text = processed_text.replace(table_info['match'], '')
    
    return processed_text, tables_found

def add_table_to_document(document, table_data, image_map, temp_dir):
    """Add a table to the document using python-docx with enhanced sizing and math support"""
    try:
        # Validate and extract table information
        rows = max(1, int(table_data.get('rows', 2)))
        cols = max(1, int(table_data.get('cols', 2)))
        table_data_array = table_data.get('tableData', [])
        
        # Validate table data structure
        if not isinstance(table_data_array, list):
            print("Warning: tableData is not a list, creating empty table")
            table_data_array = []
        
        # Ensure table_data_array has the right dimensions
        while len(table_data_array) < rows:
            table_data_array.append([])
        
        for i in range(len(table_data_array)):
            if not isinstance(table_data_array[i], list):
                table_data_array[i] = []
            while len(table_data_array[i]) < cols:
                table_data_array[i].append("")
        
        print(f"Creating enhanced table with {rows} rows and {cols} columns")
        print(f"Table data: {table_data_array}")
        
        # Create table
        table = document.add_table(rows=rows, cols=cols)
        table.style = 'Table Grid'
        
        # Set table alignment to center
        table.alignment = WD_ALIGN_PARAGRAPH.CENTER
        
        # Calculate optimal column widths based on content
        column_widths = calculate_column_widths(table_data_array, cols)
        
        # Set column widths
        for col_idx in range(cols):
            if col_idx < len(column_widths):
                table.columns[col_idx].width = Inches(column_widths[col_idx])
        
        # Fill table with data
        for row_idx in range(rows):
            for col_idx in range(cols):
                cell = table.cell(row_idx, col_idx)
                
                # Get cell content safely
                cell_content = ""
                if (row_idx < len(table_data_array) and 
                    col_idx < len(table_data_array[row_idx]) and 
                    table_data_array[row_idx][col_idx] is not None):
                    cell_content = str(table_data_array[row_idx][col_idx])
                
                print(f"Processing cell [{row_idx}][{col_idx}]: '{cell_content}'")
                
                # Process images in cell content first
                processed_content, images_found = process_images_in_text(cell_content, image_map)
                
                # Parse LaTeX expressions in the processed content
                parsed_parts = parse_latex_in_text(processed_content)
                
                # Clear existing content in cell
                cell.text = ""
                
                # Process content with enhanced math support
                if len(parsed_parts) == 1 and parsed_parts[0][1]:  # Only LaTeX expression
                    # Single LaTeX expression - try to insert as equation
                    latex_expr = parsed_parts[0][1]
                    omml_string = convert_latex_to_omml(latex_expr)
                    if omml_string:
                        try:
                            # Insert as actual equation
                            insert_omml_into_docx_inline(document, omml_string, cell.paragraphs[0])
                            print(f"Inserted equation in cell [{row_idx}][{col_idx}]: {latex_expr}")
                        except Exception as eq_error:
                            print(f"Failed to insert equation, using text fallback: {eq_error}")
                            cell.text = f"${latex_expr}$"
                    else:
                        cell.text = f"${latex_expr}$"
                else:
                    # Mixed content or text only
                    for text_part, latex_expr, _ in parsed_parts:
                        if text_part and text_part.strip():
                            # Add regular text
                            cell.text += text_part
                        elif latex_expr:
                            # Try to insert as equation for mixed content
                            omml_string = convert_latex_to_omml(latex_expr)
                            if omml_string:
                                try:
                                    # For mixed content, we'll add as text for now
                                    # Inline equations in mixed content are complex
                                    cell.text += f"${latex_expr}$"
                                except:
                                    cell.text += f"${latex_expr}$"
                            else:
                                cell.text += f"${latex_expr}$"
                
                # Add images found in cell (after text content)
                for image_info in images_found:
                    image_path = os.path.join(temp_dir, image_info['filename'])
                    if os.path.exists(image_path):
                        try:
                            # Add a new paragraph for the image in the cell
                            if cell.text.strip():
                                cell.add_paragraph()  # Add space between text and image
                            
                            paragraph = cell.paragraphs[-1]
                            run = paragraph.add_run()
                            # Calculate image size based on column width
                            image_width = min(1.5, column_widths[col_idx] * 0.8) if col_idx < len(column_widths) else 1.0
                            run.add_picture(image_path, width=Inches(image_width))
                            print(f"Added image to cell [{row_idx}][{col_idx}]: {image_info['filename']}")
                        except Exception as img_error:
                            print(f"Error adding image to cell: {img_error}")
                            # Fallback: add text reference
                            cell.text += f" [Image: {image_info['filename']}]"
        
        print(f"Successfully created enhanced table with {rows}x{cols} dimensions")
        return True
        
    except Exception as e:
        print(f"Error adding enhanced table: {e}")
        import traceback
        traceback.print_exc()
        return False

def calculate_column_widths(table_data, cols):
    """Calculate optimal column widths based on content"""
    column_widths = []
    
    for col_idx in range(cols):
        max_content_length = 0
        
        # Find the longest content in this column
        for row in table_data:
            if col_idx < len(row) and row[col_idx] is not None:
                content = str(row[col_idx])
                # Count characters, accounting for special characters
                content_length = len(content)
                # Adjust for special characters (Greek letters, symbols, etc.)
                special_chars = sum(1 for c in content if ord(c) > 127)
                content_length += special_chars * 0.5
                max_content_length = max(max_content_length, content_length)
        
        # Convert to inches (roughly 10 characters per inch)
        base_width = max(0.8, max_content_length * 0.1)
        # Cap the width to reasonable limits
        optimal_width = min(2.5, max(0.8, base_width))
        column_widths.append(optimal_width)
    
    print(f"Calculated column widths: {column_widths}")
    return column_widths

def add_table_as_text_fallback(document, table_data, image_map, temp_dir):
    """Enhanced fallback method: Add table as formatted text with better styling"""
    try:
        rows = max(1, int(table_data.get('rows', 2)))
        cols = max(1, int(table_data.get('cols', 2)))
        table_data_array = table_data.get('tableData', [])
        
        # Ensure table_data_array has the right dimensions
        while len(table_data_array) < rows:
            table_data_array.append([])
        
        for i in range(len(table_data_array)):
            if not isinstance(table_data_array[i], list):
                table_data_array[i] = []
            while len(table_data_array[i]) < cols:
                table_data_array[i].append("")
        
        print(f"Creating enhanced table as text fallback with {rows} rows and {cols} columns")
        
        # Add a note about the table
        note_paragraph = document.add_paragraph()
        note_paragraph.add_run("Table:\n").bold = True
        
        # Calculate column widths for better formatting
        column_widths = calculate_column_widths(table_data_array, cols)
        
        # Create a text-based table representation with proper spacing
        for row_idx in range(rows):
            row_parts = []
            for col_idx in range(cols):
                cell_content = ""
                if (row_idx < len(table_data_array) and 
                    col_idx < len(table_data_array[row_idx]) and 
                    table_data_array[row_idx][col_idx] is not None):
                    cell_content = str(table_data_array[row_idx][col_idx])
                
                # Clean up the cell content
                cell_content = cell_content.replace('\n', ' ').strip()
                if not cell_content:
                    cell_content = " "
                
                # Pad content to match column width
                target_width = int(column_widths[col_idx] * 10) if col_idx < len(column_widths) else 10
                padded_content = cell_content.ljust(target_width)
                row_parts.append(padded_content)
            
            # Add the row with proper spacing
            row_text = "| " + " | ".join(row_parts) + " |"
            row_paragraph = document.add_paragraph(row_text)
            row_paragraph.style = 'Normal'
            
            # Add separator line for header row
            if row_idx == 0:
                separator_parts = []
                for col_idx in range(cols):
                    target_width = int(column_widths[col_idx] * 10) if col_idx < len(column_widths) else 10
                    separator_parts.append("-" * target_width)
                separator_text = "| " + " | ".join(separator_parts) + " |"
                separator_paragraph = document.add_paragraph(separator_text)
                separator_paragraph.style = 'Normal'
        
        print("Successfully created enhanced table as text fallback")
        return True
        
    except Exception as e:
        print(f"Error creating enhanced table text fallback: {e}")
        return False

# --- Numerical Response Functions ---

def copy_numerical_answer_box_image(temp_dir):
    """Copy the numerical answer box image to the temp directory"""
    try:
        # Path to the numerical answer box image in the public directory
        source_path = os.path.join(os.path.dirname(__file__), '..', 'public', 'numerical-answer-box.png')
        dest_path = os.path.join(temp_dir, 'numerical-answer-box.png')
        
        if os.path.exists(source_path):
            import shutil
            shutil.copy2(source_path, dest_path)
            print(f"Copied numerical answer box image from {source_path} to {dest_path}")
            return True
        else:
            print(f"Numerical answer box image not found at: {source_path}")
            return False
    except Exception as e:
        print(f"Error copying numerical answer box image: {e}")
        return False

def add_numerical_response_image(document, temp_dir):
    """Add the numerical response answer box image to the document"""
    try:
        image_path = os.path.join(temp_dir, 'numerical-answer-box.png')
        if os.path.exists(image_path):
            # Add a paragraph for the numerical response image
            paragraph = document.add_paragraph()
            paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
            
            # Add the image
            run = paragraph.add_run()
            run.add_picture(image_path, width=Inches(1.0))  # Small size for answer box
            
            print("Added numerical response answer box image")
            return True
        else:
            print(f"Numerical answer box image not found at: {image_path}")
            return False
    except Exception as e:
        print(f"Error adding numerical response image: {e}")
        return False

# --- Image Processing Functions ---

def process_base64_images(base64_images, temp_dir):
    """Process base64 images and save them to temporary directory"""
    image_map = {}
    
    for i, base64_string in enumerate(base64_images):
        try:
            # Extract image data from base64 string
            if base64_string.startswith('data:image/'):
                # Handle data URI format
                header, data = base64_string.split(',', 1)
                mime_type = header.split(':')[1].split(';')[0]
                image_data = base64.b64decode(data)
            else:
                # Handle raw base64
                image_data = base64.b64decode(base64_string)
                mime_type = 'image/png'  # Default to PNG
            
            # Determine file extension
            if 'jpeg' in mime_type or 'jpg' in mime_type:
                ext = 'jpg'
            elif 'png' in mime_type:
                ext = 'png'
            elif 'gif' in mime_type:
                ext = 'gif'
            else:
                ext = 'png'  # Default
            
            # Save image to temporary directory
            filename = f"image_{i}_{hash(base64_string) % 10000}.{ext}"
            filepath = os.path.join(temp_dir, filename)
            
            with open(filepath, 'wb') as f:
                f.write(image_data)
            
            image_map[base64_string] = filename
            print(f"Saved image: {filename}")
            
        except Exception as e:
            print(f"Error processing image {i}: {e}")
            continue
    
    return image_map

def process_images_in_text(text, image_map):
    """Process image placeholders in text and return processed text with image info"""
    import re
    
    # Regex patterns for image placeholders
    graph_pattern = r'\[\[GRAPH:(data:image/[^]]+)\]\]'
    image_pattern = r'\[\[IMAGE:(data:image/[^]]+)\]\]'
    
    images_found = []
    
    # Find all image matches
    for pattern in [graph_pattern, image_pattern]:
        matches = re.finditer(pattern, text)
        for match in matches:
            base64_data = match.group(1)
            if base64_data in image_map:
                images_found.append({
                    'match': match.group(0),
                    'filename': image_map[base64_data],
                    'position': match.start()
                })
    
    # Remove image placeholders from text
    processed_text = re.sub(graph_pattern, '', text)
    processed_text = re.sub(image_pattern, '', processed_text)
    
    return processed_text, images_found

def add_image_to_document(document, image_path, width_inches=4.0, alignment='center'):
    """Add an image to the document with specified width and alignment"""
    try:
        # Add paragraph for the image
        paragraph = document.add_paragraph()
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER if alignment == 'center' else WD_ALIGN_PARAGRAPH.LEFT
        
        # Add the image
        run = paragraph.runs[0] if paragraph.runs else paragraph.add_run()
        run.add_picture(image_path, width=Inches(width_inches))
        
        return True
    except Exception as e:
        print(f"Error adding image {image_path}: {e}")
        return False

# --- Function to insert OMML into Word (FIXED) ---

def insert_omml_into_docx(document, omml_xml_string):
    """
    Inserts a raw OMML XML string as an equation into a python-docx Document object.
    
    The fix is to ensure the OMML fragment is wrapped in a temporary root
    that defines the necessary 'm' namespace before parsing with lxml.
    """
    # 
    # FIX: Define the 'm' namespace for the OMML fragment to be parsable by lxml
    # 
    # Use a dummy root element to hold the namespace definition 
    # and the OMML fragment, so lxml can parse it successfully.
    # The 'm' namespace URL is critical here.
    namespaced_omml = f'<dummy xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">{omml_xml_string}</dummy>'

    # Parse the temporary, namespaced XML string
    # omml_container will be the <dummy> element
    omml_container = etree.fromstring(namespaced_omml.encode('utf-8'))
    
    # Extract the actual OMML element (the first child of <dummy>)
    omml_element = omml_container[0] # This extracts the <m:oMathPara> element

    # --- Standard Insertion Logic ---
    
    # Define all necessary namespaces for the final Word paragraph element
    namespace_map = {
        'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
        'm': 'http://schemas.openxmlformats.org/officeDocument/2006/math',
    }
    
    # Create the top-level <w:p> element for the equation
    new_paragraph = etree.Element(
        '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p',
        nsmap=namespace_map
    )
    
    # Append the OMML element (e.g., <m:oMathPara>) to the new paragraph
    new_paragraph.append(omml_element)

    # Append the lxml element to the document body's element tree
    document._element.body.append(new_paragraph)

def insert_omml_into_docx_inline(document, omml_xml_string, paragraph):
    """
    Inserts a raw OMML XML string as an inline equation within an existing paragraph.
    """
    # Define the 'm' namespace for the OMML fragment
    namespaced_omml = f'<dummy xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">{omml_xml_string}</dummy>'
    
    # Parse the temporary, namespaced XML string
    omml_container = etree.fromstring(namespaced_omml.encode('utf-8'))
    
    # Extract the actual OMML element
    omml_element = omml_container[0]
    
    # Define namespaces
    namespace_map = {
        'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
        'm': 'http://schemas.openxmlformats.org/officeDocument/2006/math',
    }
    
    # Create a run element to hold the equation
    run_element = etree.Element(
        '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}r',
        nsmap=namespace_map
    )
    
    # Append the OMML element to the run
    run_element.append(omml_element)
    
    # Append the run to the existing paragraph
    paragraph._element.append(run_element)

def parse_latex_in_text(text):
    """
    Parse text and extract LaTeX expressions wrapped in $ characters.
    Returns a list of tuples: (text_before, latex_expression, text_after)
    """
    # Pattern to match LaTeX expressions wrapped in $ characters
    # This handles both single $ and $$ for display math
    pattern = r'\$([^$]+)\$'
    matches = list(re.finditer(pattern, text))
    
    if not matches:
        return [(text, None, None)]
    
    result = []
    last_end = 0
    
    for match in matches:
        # Add text before the LaTeX expression
        if match.start() > last_end:
            result.append((text[last_end:match.start()], None, None))
        
        # Add the LaTeX expression
        latex_expr = match.group(1).strip()
        result.append((None, latex_expr, None))
        
        last_end = match.end()
    
    # Add remaining text after the last LaTeX expression
    if last_end < len(text):
        result.append((text[last_end:], None, None))
    
    return result

def convert_latex_to_omml(latex_expression):
    """
    Convert a LaTeX expression to OMML format.
    """
    try:
        # Convert LaTeX to MathML
        mathml_output = latex2mathml.converter.convert(latex_expression)
        
        # Convert MathML to OMML
        omml_string = mathml2omml.convert(mathml_output)
        
        return omml_string
    except Exception as e:
        print(f"Error converting LaTeX '{latex_expression}': {e}")
        return None

def create_document_from_payload(payload, filename="output.docx"):
    """
    Create a Word document from a payload containing questions with LaTeX expressions and images.
    
    Args:
        payload (dict): Payload containing title, questions, imageMap, and other data
        filename (str): Output filename
    """
    # Create a new Word document
    document = Document()
    # Set default font size for normal text
    normal_style = document.styles['Normal']
    normal_style.font.size = Pt(10)
    
    # Get image map and temp directory from payload
    image_map = payload.get('imageMap', {})
    temp_dir = payload.get('tempDir', '')
    
    print(f"Using image map with {len(image_map)} images")
    print(f"Using temp directory: {temp_dir}")
    
    # Copy numerical answer box image to temp directory
    numerical_answer_box_copied = copy_numerical_answer_box_image(temp_dir)
    if numerical_answer_box_copied:
        print("Numerical answer box image copied successfully")
    else:
        print("Warning: Could not copy numerical answer box image")
    
    # Add title
    title = payload.get('title', 'Generated Document')
    title_paragraph = document.add_heading(title, 0)
    title_paragraph.alignment = 1  # Center alignment
    for run in title_paragraph.runs:
        run.font.size = Pt(32)
        run.font.color.rgb = RGBColor(0, 0, 0)  # Black color
    
    # Process questions
    questions = payload.get('questions', [])
    
    for i, question in enumerate(questions, 1):
        # Check if this is a numerical response question
        is_numerical_response = question.get('type') == 'NR' or question.get('questionType') == 'NR'
        
        # Process the question text with simple numbering
        question_text = question.get('question', '')
        if question_text:
            # Process tables in question text first
            processed_text, tables_found = process_tables_in_text(question_text, image_map, temp_dir)
            
            # Process images in question text
            processed_text, images_found = process_images_in_text(processed_text, image_map)
            
            # Parse LaTeX expressions in the processed question
            parsed_parts = parse_latex_in_text(processed_text)
            
            # Create a paragraph for the question with simple numbering
            paragraph = document.add_paragraph()
            paragraph.add_run(f"{i}. ")
            
            for text_part, latex_expr, _ in parsed_parts:
                if text_part:
                    # Add regular text
                    paragraph.add_run(text_part)
                elif latex_expr:
                    # Convert and add LaTeX as equation
                    omml_string = convert_latex_to_omml(latex_expr)
                    if omml_string:
                        insert_omml_into_docx_inline(document, omml_string, paragraph)
                    else:
                        # Fallback: add LaTeX as plain text if conversion fails
                        paragraph.add_run(f"${latex_expr}$")
            
            # Add tables found in the question
            for table_info in tables_found:
                print(f"Processing table in question {i}: {table_info['data']}")
                success = add_table_to_document(document, table_info['data'], image_map, temp_dir)
                if not success:
                    print(f"Primary table creation failed, trying text fallback...")
                    success = add_table_as_text_fallback(document, table_info['data'], image_map, temp_dir)
                
                if success:
                    document.add_paragraph()  # Add space after table
                else:
                    # Final fallback: add a note about the table
                    document.add_paragraph(f"[Table could not be rendered: {table_info['data']}]")
            
            # Add images found in the question
            for image_info in images_found:
                image_path = os.path.join(temp_dir, image_info['filename'])
                if os.path.exists(image_path):
                    add_image_to_document(document, image_path, width_inches=4.0, alignment='center')
                    document.add_paragraph()  # Add space after image
            
            # Add numerical response image if this is a numerical response question
            if is_numerical_response:
                print(f"Adding numerical response image for question {i}")
                add_numerical_response_image(document, temp_dir)
                document.add_paragraph()  # Add space after numerical response image
        
        # Add choices if they exist
        choices = question.get('choices', [])
        if choices:
            for j, choice in enumerate(choices):
                # Process tables in choice text first
                processed_choice, choice_tables = process_tables_in_text(choice, image_map, temp_dir)
                
                # Process images in choice text
                processed_choice, choice_images = process_images_in_text(processed_choice, image_map)
                
                # Parse LaTeX in choice text
                parsed_choice = parse_latex_in_text(processed_choice)
                choice_paragraph = document.add_paragraph()
                
                # Add choice letter first
                choice_paragraph.add_run(f"{chr(65 + j)}. ")
                
                for text_part, latex_expr, _ in parsed_choice:
                    if text_part:
                        choice_paragraph.add_run(text_part)
                    elif latex_expr:
                        omml_string = convert_latex_to_omml(latex_expr)
                        if omml_string:
                            insert_omml_into_docx_inline(document, omml_string, choice_paragraph)
                        else:
                            choice_paragraph.add_run(f"${latex_expr}$")
                
                # Add tables found in the choice
                for table_info in choice_tables:
                    print(f"Processing table in choice {j}: {table_info['data']}")
                    success = add_table_to_document(document, table_info['data'], image_map, temp_dir)
                    if not success:
                        print(f"Primary table creation failed, trying text fallback...")
                        success = add_table_as_text_fallback(document, table_info['data'], image_map, temp_dir)
                    
                    if success:
                        document.add_paragraph()  # Add space after table
                    else:
                        # Final fallback: add a note about the table
                        document.add_paragraph(f"[Table could not be rendered: {table_info['data']}]")
                
                # Add images found in the choice
                for image_info in choice_images:
                    image_path = os.path.join(temp_dir, image_info['filename'])
                    if os.path.exists(image_path):
                        add_image_to_document(document, image_path, width_inches=3.0, alignment='left')
                        document.add_paragraph()  # Add space after image
        
        # Add answer if it exists (but not for numerical response or written response questions)
        answer = question.get('answer', '')
        if answer and not is_numerical_response and question.get('type') != 'WR':
            document.add_paragraph("Answer:")
            # Parse LaTeX in answer
            parsed_answer = parse_latex_in_text(answer)
            answer_paragraph = document.add_paragraph()
            
            for text_part, latex_expr, _ in parsed_answer:
                if text_part:
                    answer_paragraph.add_run(text_part)
                elif latex_expr:
                    omml_string = convert_latex_to_omml(latex_expr)
                    if omml_string:
                        insert_omml_into_docx_inline(document, omml_string, answer_paragraph)
                    else:
                        answer_paragraph.add_run(f"${latex_expr}$")
        
        # Add some space between questions
        document.add_paragraph()
    
    # Save the document
    document.save(filename)
    print(f"Successfully created '{filename}' with {len(questions)} questions.")
    
    return filename

def create_math_problem_document(latex_input, problem_type="solve", filename="math_problem.docx"):
    """
    Create a Word document with an inline mathematical equation.
    
    Args:
        latex_input (str): LaTeX mathematical expression
        problem_type (str): Type of problem ("solve", "evaluate", "simplify", "graph")
        filename (str): Output filename
    """
    # Convert LaTeX to MathML
    mathml_output = latex2mathml.converter.convert(latex_input)
    
    # Convert MathML to OMML
    omml_string = mathml2omml.convert(mathml_output)
    
    # Create a new Word document
    document = Document()
    # Set default font size for normal text
    normal_style = document.styles['Normal']
    normal_style.font.size = Pt(10)
    
    # Add a title based on problem type
    titles = {
        "solve": "Algebraic Problem",
        "evaluate": "Evaluation Problem", 
        "simplify": "Simplification Problem",
        "graph": "Graphing Problem"
    }
    title_paragraph = document.add_heading(titles.get(problem_type, "Mathematical Problem"), 0)
    title_paragraph.alignment = 1  # Center alignment
    for run in title_paragraph.runs:
        run.font.size = Pt(32)
        run.font.color.rgb = RGBColor(0, 0, 0)  # Black color
    
    # Create a paragraph with inline text and equation
    paragraph = document.add_paragraph()
    
    # Add the beginning of the sentence based on problem type
    problem_texts = {
        "solve": "Solve the following equation: ",
        "evaluate": "Evaluate the following expression: ",
        "simplify": "Simplify the following expression: ",
        "graph": "Graph the following function: "
    }
    paragraph.add_run(problem_texts.get(problem_type, "Solve the following equation: "))
    
    # Insert the OMML equation inline
    insert_omml_into_docx_inline(document, omml_string, paragraph)
    
    # Add the rest of the sentence
    paragraph.add_run(", and explain each step in detail.")
    
    # Add some space
    document.add_paragraph()
    
    # Add instructions for the solution based on problem type
    if problem_type == "solve":
        document.add_paragraph("Solution Steps:")
        document.add_paragraph("1. Identify the type of equation")
        document.add_paragraph("2. Apply appropriate algebraic techniques")
        document.add_paragraph("3. Simplify the expression")
        document.add_paragraph("4. Solve for the variable")
        document.add_paragraph("5. Verify your solution")
    elif problem_type == "evaluate":
        document.add_paragraph("Evaluation Steps:")
        document.add_paragraph("1. Substitute given values")
        document.add_paragraph("2. Follow order of operations")
        document.add_paragraph("3. Simplify step by step")
        document.add_paragraph("4. Check your arithmetic")
    elif problem_type == "simplify":
        document.add_paragraph("Simplification Steps:")
        document.add_paragraph("1. Factor common terms")
        document.add_paragraph("2. Apply algebraic identities")
        document.add_paragraph("3. Combine like terms")
        document.add_paragraph("4. Reduce fractions if possible")
    elif problem_type == "graph":
        document.add_paragraph("Graphing Steps:")
        document.add_paragraph("1. Identify the function type")
        document.add_paragraph("2. Find key points (intercepts, vertex)")
        document.add_paragraph("3. Determine domain and range")
        document.add_paragraph("4. Plot points and draw the curve")
    
    # Save the resulting Word document
    document.save(filename)
    print(f"\nSuccessfully created '{filename}' with the inline OMML equation.")
    
    return filename

# --- Main Execution ---

def main():
    """
    Main function to handle payload input and generate Word document.
    Can be called with a payload file as argument or run interactively.
    """
    if len(sys.argv) > 1:
        # If payload file is provided as command line argument
        try:
            payload_file = sys.argv[1]
            filename = sys.argv[2] if len(sys.argv) > 2 else "output.docx"
            
            # Read payload from file
            with open(payload_file, 'r', encoding='utf-8') as f:
                payload = json.load(f)
            
            create_document_from_payload(payload, filename)
        except (json.JSONDecodeError, FileNotFoundError) as e:
            print(f"Error: {e}")
            return
    else:
        # Interactive mode or default test
        print("No payload provided. Running in test mode...")
        
        # Create a sample payload for testing
        sample_payload = {
            "title": "Sample Math Quiz",
            "questions": [
                {
                    "question": "Determine the value of $\\cos\\left(\\frac{7\\pi}{6}\\right)$.",
                    "choices": ["$-1/2$", "$-\\sqrt{3}/2$", "$1/2$", "$\\sqrt{3}/2$"],
                    "answer": "$-\\sqrt{3}/2$"
                },
                {
                    "question": "Evaluate $\\tan\\left(\\frac{5\\pi}{3}\\right)$.",
                    "choices": ["$-\\sqrt{3}$", "$-1$", "$1$", "$\\sqrt{3}$"],
                    "answer": "$-\\sqrt{3}$"
                },
                {
                    "question": "What is the exact value of $\\sec\\left(\\frac{2\\pi}{3}\\right)$?",
                    "choices": ["-2", "-1", "1", "2"],
                    "answer": "-2"
                }
            ]
        }
        
        create_document_from_payload(sample_payload, "sample_quiz.docx")

if __name__ == "__main__":
    main()