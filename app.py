"""
AI-Powered Voice Calculator - Web Application
Flask server with colorful UI and voice functionality
"""

from flask import Flask, render_template, request, jsonify
import re
import os

app = Flask(__name__)
app.config['JSON_SORT_KEYS'] = False

def parse_expression(text):
    """
    Parse the voice input text and extract numbers and operation.
    
    Args:
        text (str): The text containing the mathematical expression
        
    Returns:
        dict: Result containing num1, operation, num2, and status
    """
    # Replace word numbers with digits
    word_to_num = {
        'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4',
        'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9',
        'ten': '10', 'eleven': '11', 'twelve': '12', 'thirteen': '13',
        'fourteen': '14', 'fifteen': '15', 'sixteen': '16', 'seventeen': '17',
        'eighteen': '18', 'nineteen': '19', 'twenty': '20', 'thirty': '30',
        'forty': '40', 'fifty': '50', 'sixty': '60', 'seventy': '70',
        'eighty': '80', 'ninety': '90', 'hundred': '100'
    }
    
    text = text.lower()
    for word, num in word_to_num.items():
        text = text.replace(word, num)
    
    # Define operation keywords (ordered by length to match longest first)
    operations = {
        'multiplied by': '*',
        'divided by': '/',
        'multiply by': '*',
        'divide by': '/',
        'plus': '+',
        'add': '+',
        'addition': '+',
        'minus': '-',
        'subtract': '-',
        'subtraction': '-',
        'times': '*',
        'multiply': '*',
        'multiplication': '*',
        'divide': '/',
        'division': '/',
        'x': '*',
        '*': '*',
        '+': '+',
        '-': '-',
        '/': '/',
        '÷': '/'
    }
    
    # Find the operation in the text
    operation = None
    operation_symbol = None
    parts = None
    
    # Sort operations by length (longest first) to match "multiplied by" before "multiply"
    sorted_operations = sorted(operations.items(), key=lambda x: len(x[0]), reverse=True)
    
    for op_word, op_symbol in sorted_operations:
        if op_word in text:
            operation = op_word
            operation_symbol = op_symbol
            parts = text.split(op_word, 1)  # Split only on first occurrence
            break
    
    if not operation or not parts or len(parts) < 2:
        return {'status': 'error', 'message': 'No operation found. Try: "5 plus 3" or "10 divided by 2"'}
    
    # Extract numbers from the parts
    try:
        # Clean and extract numbers from first part
        numbers_before = re.findall(r'-?\d+\.?\d*', parts[0].strip())
        if not numbers_before:
            return {'status': 'error', 'message': 'No first number found. Try: "5 plus 3"'}
        num1 = float(numbers_before[-1])  # Take the last number before operation
        
        # Clean and extract numbers from second part
        numbers_after = re.findall(r'-?\d+\.?\d*', parts[1].strip())
        if not numbers_after:
            return {'status': 'error', 'message': 'No second number found. Try: "5 plus 3"'}
        num2 = float(numbers_after[0])  # Take the first number after operation
        
        return {
            'status': 'success',
            'num1': num1,
            'operation': operation_symbol,
            'num2': num2
        }
        
    except (IndexError, ValueError) as e:
        return {'status': 'error', 'message': f'Error parsing numbers: {str(e)}. Try: "5 plus 3"'}

def calculate(num1, operation, num2):
    """
    Perform the mathematical calculation.
    
    Args:
        num1 (float): First number
        operation (str): Operation symbol (+, -, *, /)
        num2 (float): Second number
        
    Returns:
        dict: Result containing answer and status
    """
    try:
        if operation == '+':
            result = num1 + num2
        elif operation == '-':
            result = num1 - num2
        elif operation == '*':
            result = num1 * num2
        elif operation == '/':
            if num2 == 0:
                return {'status': 'error', 'message': 'Division by zero is not allowed'}
            result = num1 / num2
        else:
            return {'status': 'error', 'message': 'Invalid operation'}
        
        return {'status': 'success', 'result': result}
        
    except Exception as e:
        return {'status': 'error', 'message': str(e)}

def format_number(num):
    """Format the number for display."""
    if num == int(num):
        return str(int(num))
    else:
        return str(round(num, 2))

@app.route('/')
def index():
    """Render the main page."""
    return render_template('index.html')

@app.route('/calculate', methods=['POST'])
def calculate_expression():
    """Process calculation request from the web interface."""
    data = request.json
    text = data.get('text', '')
    
    if not text:
        return jsonify({'status': 'error', 'message': 'No text provided'})
    
    # Parse the expression
    parsed = parse_expression(text)
    
    if parsed['status'] == 'error':
        return jsonify(parsed)
    
    # Perform calculation
    result = calculate(parsed['num1'], parsed['operation'], parsed['num2'])
    
    if result['status'] == 'error':
        return jsonify(result)
    
    # Format the result
    num1_str = format_number(parsed['num1'])
    num2_str = format_number(parsed['num2'])
    answer_str = format_number(result['result'])
    
    operation_names = {'+': 'plus', '-': 'minus', '*': 'multiplied by', '/': 'divided by'}
    operation_name = operation_names.get(parsed['operation'], parsed['operation'])
    
    expression = f"{num1_str} {parsed['operation']} {num2_str}"
    result_text = f"{num1_str} {operation_name} {num2_str} equals {answer_str}"
    
    return jsonify({
        'status': 'success',
        'expression': expression,
        'result': answer_str,
        'result_text': result_text,
        'num1': num1_str,
        'num2': num2_str,
        'operation': parsed['operation']
    })

if __name__ == '__main__':
    # Create templates directory if it doesn't exist
    os.makedirs('templates', exist_ok=True)
    os.makedirs('static', exist_ok=True)
    
    # Get configuration from environment or use defaults
    debug_mode = os.getenv('FLASK_DEBUG', 'True') == 'True'
    host = os.getenv('FLASK_HOST', '0.0.0.0')
    port = int(os.getenv('FLASK_PORT', 5000))
    
    print("\n" + "="*60)
    print("🎨 AI-Powered Voice Calculator - Web Interface")
    print("="*60)
    print("\n✨ Server starting...")
    print(f"🌐 Open your browser and go to: http://localhost:{port}")
    print("\n💡 Features:")
    print("   - Click the microphone button to speak")
    print("   - Or type your calculation")
    print("   - Beautiful colorful interface")
    print("   - Copy results to clipboard")
    print("   - Keyboard shortcuts support")
    print("\n⚠️  Press Ctrl+C to stop the server\n")
    
    app.run(debug=debug_mode, host=host, port=port)
