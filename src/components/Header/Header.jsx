import "./Header.css";
import avatar from "../../assets/avatar.png";

function Header({
  finalBalance,
  formatMoney,
  balanceAfterExpense,
  onCalculatorClick,
  isCalculatorOpen,
}) {
  return (
    <header className="header">
      <div className="header__title">
        <h1 className="header__title">EZA - Mobile Wallet</h1>
        <button
          type="button"
          className={`header__calculator-button ${
            isCalculatorOpen ? "header__calculator-button_active" : ""
          }`}
          onClick={onCalculatorClick}
          aria-label="Open calculator"
        >
          🧮
        </button>
      </div>
      <div className="header__user-container">
        <div className="header__information">
          <h3 className="header__username">Kareem Edwards</h3>
          <div className="balance__input">
            <label className="card__label">
              <p className="card__label-title">Current Balance</p>
              <input
                type="text"
                className="card__input-header"
                placeholder="Balance"
                value={formatMoney(finalBalance)}
                readOnly
              />
            </label>
            <label className="card__label">
              <p className="card__label-title">Bal. after Expense</p>
              <input
                type="text"
                className="card__input-header"
                placeholder="Balance"
                value={formatMoney(balanceAfterExpense)}
                readOnly
              />
            </label>
          </div>
        </div>
        <img src={avatar} alt="Kareem Edwards" className="header__avatar" />
      </div>
    </header>
  );
}

export default Header;
