# AI-Powered Voice Calculator

A beautiful web-based voice calculator with a colorful UI that uses browser speech recognition to perform mathematical calculations and speaks the results back to you.

## Features

- **🎨 Beautiful Colorful UI**: Modern gradient design with smooth animations
- **🎤 Voice Input**: Browser-based speech recognition (works in Chrome/Edge)
- **⌨️ Text Input**: Type calculations manually or use voice
- **🔊 Voice Output**: Speaks results using browser text-to-speech
- **📊 Calculation History**: Saves last 10 calculations in browser storage
- **💡 Quick Examples**: One-click example buttons
- **📱 Responsive Design**: Works on desktop, tablet, and mobile

## Supported Operations

The calculator understands various formats:
- **Addition**: `5 plus 3`, `5 + 3`, `5 add 3`
- **Subtraction**: `7 minus 4`, `7 - 4`, `7 subtract 4`
- **Multiplication**: `6 times 5`, `6 * 5`, `6 x 5`, `6 multiplied by 5`
- **Division**: `10 divided by 2`, `10 / 2`, `10 ÷ 2`, `10 divide 2`

## Requirements

- Python 3.6 or higher
- Modern web browser (Chrome or Edge recommended for voice features)
- Microphone (for voice input)

## Installation

1. **Create a virtual environment**:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

## Usage

1. **Start the web server**:
   ```bash
   python app.py
   ```

2. **Open your browser** and go to:
   ```
   http://localhost:5000
   ```

3. **Use the calculator**:
   - **Voice Input**: Click the 🎤 microphone button and speak your calculation
   - **Text Input**: Type your calculation in the input box
   - **Quick Examples**: Click any example card below
   - Press "Calculate" button or Enter to compute
   - Results are displayed and spoken aloud

4. **Access from other devices** on your network:
   ```
   http://YOUR_IP:5000
   ```

5. **Stop the server**: Press `Ctrl+C` in the terminal

## Project Structure

```
AI_project/
├── app.py                 # Flask web server
├── requirements.txt       # Python dependencies
├── templates/
│   └── index.html        # HTML interface
├── static/
│   ├── style.css         # Colorful CSS styling
│   └── script.js         # JavaScript for voice/UI logic
└── README.md             # This file
```

## Code Structure

### Backend (`app.py`):
- `parse_expression()`: Extracts numbers and operations from text
- `calculate()`: Performs mathematical calculations
- `format_number()`: Formats numbers for display
- `/` route: Serves the main page
- `/calculate` route: Processes calculation requests

### Frontend:
- **HTML**: Beautiful card-based layout with animations
- **CSS**: Gradient colors, smooth transitions, responsive design
- **JavaScript**: Browser speech recognition, text-to-speech, history management

## Browser Compatibility

- **Chrome/Edge**: ✅ Full support (voice input & output)
- **Firefox**: ⚠️ Limited (no browser speech recognition)
- **Safari**: ⚠️ Limited (partial speech API support)

## Troubleshooting

- **Voice not working**: Use Chrome or Edge browser and allow microphone permissions
- **Microphone permissions**: Click the 🔒 icon in the browser address bar to grant access
- **"No operation found" error**: Make sure to include an operation word (plus, minus, times, divided by) or symbol (+, -, *, /)
- **Port already in use**: Change port in `app.py` or stop other Flask applications

## Future Enhancements

- Support for more complex expressions (parentheses, order of operations)
- Multiple operations in one expression
- Advanced operations (square root, power, percentage, etc.)
- Dark mode theme
- Export calculation history
- Keyboard shortcuts

## License

This project is open source and available for educational purposes.
