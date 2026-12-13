import { useState, useEffect } from "react";
import ModalWithForm from "../ModalWithForm/ModalWithForm";
import "./CalculatorModal.css";

function CalculatorModal({ isOpen, onClose }) {
  const [display, setDisplay] = useState("0");
  const [previousValue, setPreviousValue] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingForNumber, setWaitingForNumber] = useState(false);

  const handleNumber = (number) => {
    const current = waitingForNumber || display === "Error" ? "0" : display;

    if (number === "." && current.includes(".")) return;

    setDisplay(
      number === "."
        ? current + "."
        : current === "0"
          ? number
          : current + number,
    );

    setWaitingForNumber(false);
  };

  const calculate = (first, second, operation) => {
    switch (operation) {
      case "+":
        return first + second;

      case "-":
        return first - second;

      case "×":
        return first * second;

      case "÷":
        return second === 0 ? NaN : first / second;

      default:
        return second;
    }
  };

  const handleOperator = (nextOperator) => {
    const currentValue = Number(display);

    let result = currentValue;

    if (previousValue !== null && operator && !waitingForNumber) {
      result = calculate(previousValue, currentValue, operator);
    }

    if (!Number.isFinite(result)) {
      setDisplay("Error");
      setPreviousValue(null);
      setOperator(null);
      setWaitingForNumber(true);
      return;
    }

    result = Number(result.toPrecision(12));

    setDisplay(String(result));
    setPreviousValue(nextOperator === "=" ? null : result);
    setOperator(nextOperator === "=" ? null : nextOperator);
    setWaitingForNumber(true);
  };

  const handleClear = () => {
    setDisplay("0");
    setPreviousValue(null);
    setOperator(null);
    setWaitingForNumber(false);
  };

  const handleDelete = () => {
    setDisplay((previous) =>
      previous.length > 1 && previous !== "Error" ? previous.slice(0, -1) : "0",
    );
  };

  const handlePercentage = () => {
    setDisplay(String(Number(display) / 100));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleOperator("=");
  };

  const buttons = [
    "AC",
    "⌫",
    "%",
    "÷",
    "7",
    "8",
    "9",
    "×",
    "4",
    "5",
    "6",
    "-",
    "1",
    "2",
    "3",
    "+",
    "0",
    ".",
    "=",
  ];

  const handleButtonClick = (button) => {
    if (button === "AC") {
      handleClear();
    } else if (button === "⌫") {
      handleDelete();
    } else if (button === "%") {
      handlePercentage();
    } else if (["+", "-", "×", "÷", "="].includes(button)) {
      handleOperator(button);
    } else {
      handleNumber(button);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      const key = e.key;

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (/^[0-9]$/.test(key) || key === ".") {
        e.preventDefault();
        handleButtonClick(key);
      } else if (["+", "-", "%"].includes(key)) {
        e.preventDefault();
        handleButtonClick(key);
      } else if (key === "*") {
        e.preventDefault();
        handleButtonClick("×");
      } else if (key === "/") {
        e.preventDefault();
        handleButtonClick("÷");
      } else if (key === "Enter" || key === "=") {
        e.preventDefault();
        handleButtonClick("=");
      } else if (key === "Backspace") {
        e.preventDefault();
        handleButtonClick("⌫");
      } else if (key === "Delete") {
        e.preventDefault();
        handleButtonClick("AC");
      } else if (key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  });

  if (!isOpen) return null;

  return (
    <ModalWithForm
      isOpen={isOpen}
      title="Calculator"
      onClose={onClose}
      onSubmit={handleSubmit}
      showSubmitButton={false}
    >
      <div className="calculator">
        <div className="calculator__display">
          <p className="calculator__expression">
            {previousValue !== null && `${previousValue} ${operator}`}
          </p>

          <p className="calculator__result">{display}</p>
        </div>

        <div className="calculator__buttons">
          {buttons.map((button) => (
            <button
              type="button"
              key={button}
              className={`calculator__button ${
                ["+", "-", "×", "÷", "="].includes(button)
                  ? "calculator__button_operator"
                  : ""
              } ${button === "0" ? "calculator__button_zero" : ""}`}
              onClick={() => handleButtonClick(button)}
            >
              {button}
            </button>
          ))}
        </div>
      </div>
    </ModalWithForm>
  );
}

export default CalculatorModal;
