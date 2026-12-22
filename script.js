
class Calculator {

    constructor(previousOperandElement, currentOperandElement) {

        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.history = JSON.parse(localStorage.getItem('neonCalcHistory')) || [];
        this.clear();
    }

    // Reset calculator
    clear() {

        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;

        this.updateDisplay();
    }

    // Delete last digit
    delete() {

        if (this.currentOperand === 'Error') {
            this.clear();
            return;
        }

        this.currentOperand =
            this.currentOperand.toString().slice(0, -1);

        if (this.currentOperand === '') {
            this.currentOperand = '0';
        }

        this.updateDisplay();
    }

    // Append number
    appendNumber(number) {

        if (this.currentOperand === 'Error') {
            this.currentOperand = '0';
        }

        if (number === '.' &&
            this.currentOperand.includes('.')) {
            return;
        }

        if (number === '.' && this.currentOperand === '') {
            this.currentOperand = '0';
        }

        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else {
            this.currentOperand += number;
        }

        this.updateDisplay();
    }

    // Select arithmetic operation
    chooseOperation(operation) {

        if (this.currentOperand === 'Error') {
            return;
        }

        if (this.currentOperand === '') {
            return;
        }

        if (this.previousOperand !== '') {
            this.compute();
        }

        this.operation = operation;

        this.previousOperand = this.currentOperand;
        this.currentOperand = '';

        this.updateDisplay();
    }

    // Percentage calculation
    percentage() {

        if (this.currentOperand === '' ||
            this.currentOperand === 'Error') {
            return;
        }

        this.currentOperand =
            (parseFloat(this.currentOperand) / 100).toString();

        this.updateDisplay();
    }

    // Perform calculation
    
compute() {

    let computation;

    const previous = parseFloat(this.previousOperand);
    const current = parseFloat(this.currentOperand);

    if (this.operation === undefined ||
        this.currentOperand === '') {
        return;
    }

    if (isNaN(previous) || isNaN(current)) {
        return;
    }

    // Store calculation expression
    const expression =
        `${previous} ${this.operation} ${current}`;

    switch (this.operation) {

        case '+':
            computation = previous + current;
            break;

        case '−':
        case '-':
            computation = previous - current;
            break;

        case '×':
        case '*':
            computation = previous * current;
            break;

        case '÷':
        case '/':
            if (current === 0) {
                computation = 'Error';
            } else {
                computation = previous / current;
            }
            break;

        default:
            return;
    }

    if (computation !== 'Error' &&
        !Number.isFinite(computation)) {
        computation = 'Error';
    }

    if (computation !== 'Error') {

        computation =
            parseFloat(computation.toPrecision(12)).toString();

        // Save calculation in history
        this.history.unshift({
            expression: expression,
            result: computation
        });

        // Keep only latest 10 calculations
        this.history = this.history.slice(0, 10);
        localStorage.setItem(
            'neonCalcHistory',
            JSON.stringify(this.history)
        );

        renderHistory();
    }

    this.currentOperand = computation.toString();

    this.operation = undefined;
    this.previousOperand = '';

    this.updateDisplay();
}


    // Update calculator screen
    updateDisplay() {

        this.currentOperandElement.innerText =
            this.currentOperand;

        if (this.operation != null) {

            this.previousOperandElement.innerText =
                `${this.previousOperand} ${this.operation}`;

        } else {

            this.previousOperandElement.innerText = '';
        }
    }
}


// Connect HTML elements with JavaScript

const previousOperandElement =
    document.querySelector('.previous-operand');

const currentOperandElement =
    document.querySelector('.current-operand');

const calculator = new Calculator(
    previousOperandElement,
    currentOperandElement
);


// Button functionality

const buttons = document.querySelectorAll('.buttons button');

buttons.forEach(button => {

    button.addEventListener('click', () => {

        const value = button.innerText.trim();

        if (!isNaN(value) && value !== '') {

            calculator.appendNumber(value);

        } else if (value === '.') {

            calculator.appendNumber('.');

        } else if (button.classList.contains('clear')) {

            calculator.clear();

        } else if (button.classList.contains('delete')) {

            calculator.delete();

        } else if (button.classList.contains('equals')) {

            calculator.compute();

        } else if (value === '%') {

            calculator.percentage();

        } else {

            calculator.chooseOperation(value);
        }

    });

});


// Keyboard support

document.addEventListener('keydown', event => {

    const key = event.key;

    if (/^[0-9.]$/.test(key)) {

        calculator.appendNumber(key);

    } else if (key === '+' || key === '-') {

        calculator.chooseOperation(
            key === '-' ? '−' : key
        );

    } else if (key === '*') {

        calculator.chooseOperation('×');

    } else if (key === '/') {

        event.preventDefault();
        calculator.chooseOperation('÷');

    } else if (key === 'Enter' || key === '=') {

        event.preventDefault();
        calculator.compute();

    } else if (key === 'Backspace') {

        calculator.delete();

    } else if (key === 'Escape') {

        calculator.clear();

    } else if (key === '%') {

        calculator.percentage();
    }

});

// History elements
const historyToggle =
    document.getElementById('historyToggle');

const historyPanel =
    document.getElementById('historyPanel');

const historyList =
    document.getElementById('historyList');

const clearHistoryButton =
    document.getElementById('clearHistory');


// Display calculation history
function renderHistory() {

    historyList.innerHTML = '';

    if (calculator.history.length === 0) {

        historyList.innerHTML =
            '<p>No calculations yet.</p>';

        return;
    }

    calculator.history.forEach(item => {

        const historyItem = document.createElement('div');

        historyItem.classList.add('history-item');

        historyItem.textContent =
            `${item.expression} = ${item.result}`;

        historyList.appendChild(historyItem);

    });
}


// Open and close history panel
historyToggle.addEventListener('click', () => {

    historyPanel.classList.toggle('active');

});


// Clear history
clearHistoryButton.addEventListener('click', () => {

    calculator.history = [];

    localStorage.removeItem('neonCalcHistory');

    renderHistory();

});

renderHistory();
