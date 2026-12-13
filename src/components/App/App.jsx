import { useState, useEffect } from "react";
import { Routes, Route, Link, useLocation, NavLink } from "react-router-dom";
import Footer from "../Footer/Footer";
import Header from "../Header/Header";
import History from "../History/History";
import MainCards from "../MainCards/MainCards";
import GrocerySection from "../GrocerySection/GrocerySection";
import TrainPassSection from "../TrainPassSection/TrainPassSection";
import CarPaymentSection from "../CarPaymentSection/CarPaymentSection";
import {
  initialBills,
  initialRecurringBill,
  initialAdditionalBills,
} from "../../utils/Constants";
import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} from "../../utils/app";
import "./App.css";
import BudgetModal from "../cardModal/budgetCardModal";
import BillModal from "../cardModal/billCardModal";
import ExtraBillModal from "../cardModal/extraBillModalCard";
import DeleteModal from "../deleteModal/deleteModal";
import UpComing from "../UpComing/UpComing";
import Navbar from "./Navbar";
import Dashboard from "../Dashboard/Dashboard";
import CalculatorModal from "../CalculatorModal/CalculatorModal";

function App() {
  /* Modals */
  const [activeModal, setActiveModal] = useState("");

  const closeModal = () => {
    setActiveModal("");
    setSelectedBudget(null);
  };

  const [selectedBudget, setSelectedBudget] = useState(null);

  const location = useLocation();

  const pageTitle =
    location.pathname === "/upComingBudgets"
      ? "Upcoming Budgets"
      : location.pathname === "/history"
        ? "Budget History"
        : location.pathname === "/salarysection"
          ? "Salary Section"
          : location.pathname === "/groceries"
            ? "Grocery Section"
            : location.pathname === "/trainpass"
              ? "Train Payment Section"
              : location.pathname === "/carpaymentpage"
                ? "Car Payment Section"
                : "My Budgets";

  const handleBudgetClick = (budget) => {
    setSelectedBudget(budget);
    setActiveModal("New Budget");
  };

  const handleBillClick = (bill) => {
    setActiveModal("bill");
    setSelectedBudget(bill);
  };

  const handleExtraSpendingClick = () => setActiveModal("extra-bill");

  const handleCalculatorClick = () => {
    setActiveModal((previous) =>
      previous === "calculator" ? "" : "calculator",
    );
  };

  /* Budgets*/
  const [budgets, setBudgets] = useState([]);

  const getDateOnly = (date) => {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const draftBudgets = budgets.filter(
    (budget) => !budget.startDate || !budget.endDate,
  );

  const mainBudgets = budgets.find((budget) => {
    if (!budget.startDate || !budget.endDate) {
      return false;
    }

    const startDate = getDateOnly(budget.startDate);
    const endDate = getDateOnly(budget.endDate);

    return startDate <= today && endDate >= today;
  });

  const upComingBudgets = budgets.filter((budget) => {
    if (!budget.startDate) {
      return false;
    }

    const startDate = getDateOnly(budget.startDate);

    return startDate > today;
  });

  const historyBudgets = budgets.filter((budget) => {
    if (!budget.endDate) {
      return false;
    }

    const endDate = getDateOnly(budget.endDate);

    return endDate < today;
  });

  useEffect(() => {
    getBudgets()
      .then((data) => {
        setBudgets([...data].reverse());
      })
      .catch(console.error);
  }, []);

  const handleAddBudget = () => {
    createBudget({
      name: "New Budget",
      salary: 0,
      startDate: "",
      endDate: "",
      currentBalance: 0,
      isOpen: false,
      isBillsOpen: false,
      isExtraBillsOpen: false,
      utilityBills: initialBills,
      groceryBudget: "",
      groceryItems: [],
      trainPassBudget: "",
      trainPassItems: [],
      carPaymentBudget: [],
      carPaymentItems: [],
      recurringBills: initialRecurringBill,
      additionalBills: initialAdditionalBills,
      BudgetModal: "",
      BillModal: "bills",
      ExtraBillModal: "Extra Spending",
      DeleteModal: "delete",
    })
      .then((res) => {
        setBudgets((prevBudgets) => [res.data, ...prevBudgets]);
      })
      .catch(console.error);
  };

  const handleToggleBudgetOpen = (budgetId) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      isOpen: !budget.isOpen,
    });
  };

  const handleToggleBillsOpen = (budgetId) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      isBillsOpen: !budget.isBillsOpen,
    });
  };

  const handleToggleExtraSpendingOpen = (budgetId) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      isExtraBillsOpen: !budget.isExtraBillsOpen,
    });
  };

  const handleDateChange = (budgetId, dateField, newDate) => {
    const budget = budgets.find((budget) => budget._id === budgetId);

    if (!budget) {
      console.error("Budget not found:", budgetId);
      return;
    }

    const updatedBudget = {
      ...budget,
      [dateField]: newDate,
    };

    handleSaveBudget(budgetId, updatedBudget);
  };

  const handleAddBudgetName = (newName) => {
    if (!selectedBudget) return;

    const updatedBudget = {
      ...selectedBudget,
      name: newName,
    };

    handleSaveBudget(selectedBudget._id, updatedBudget);
    closeModal();
  };

  const handleSaveBudget = (budgetId, updatedData) => {
    updateBudget(budgetId, updatedData)
      .then((res) => {
        setBudgets((prev) =>
          prev.map((budget) => (budget._id === budgetId ? res.data : budget)),
        );
      })
      .catch(console.error);
  };

  const handleOpenDeleteModal = (budget) => {
    setSelectedBudget(budget);
    setActiveModal("delete");
  };

  const handleConfirmDeleteBudget = () => {
    if (!selectedBudget) return;

    handleDeleteBudgetCard(selectedBudget._id);
    closeModal();
  };

  /*Grocery Section */
  const handleGroceryBudgetChange = (budgetId, value) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      groceryBudget: value,
    });
  };

  const handleAddGroceryItem = (budgetId, newItem) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      groceryItems: [
        ...(budget.groceryItems || []),
        { id: crypto.randomUUID(), ...newItem },
      ],
    });
  };

  const handleDeleteGroceryItem = (budgetId, groceryId) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      groceryItems: budget.groceryItems.filter(
        (item) => (item._id || item.id) !== groceryId,
      ),
    });
  };

  /*Train Pass Section */
  const handleTrainPassBudgetChange = (budgetId, value) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      trainPassBudget: value,
    });
  };

  const handleAddTrainPassItem = (budgetId, newItem) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      trainPassItems: [
        ...(budget.trainPassItems || []),
        { id: crypto.randomUUID(), ...newItem },
      ],
    });
  };

  const handleDeleteTrainPassItem = (budgetId, itemId) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      trainPassItems: (budget.trainPassItems || []).filter(
        (item) => (item._id || item.id) !== itemId,
      ),
    });
  };

  /*Car Payment Section */
  const handleCarPaymentBudgetChange = (budgetId, value) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      carPaymentBudget: value,
    });
  };

  const handleAddCarPaymentItem = (budgetId, newItem) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      carPaymentItems: [
        ...(budget.carPaymentItems || []),
        { id: crypto.randomUUID(), ...newItem },
      ],
    });
  };

  const handleDeleteCarPaymentItem = (budgetId, itemId) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      carPaymentItems: (budget.carPaymentItems || []).filter(
        (item) => (item._id || item.id) !== itemId,
      ),
    });
  };

  /* Current Bank Balance*/
  const handleCurrentBalanceChange = (budgetId, value) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      currentBalance: value,
    });
  };

  const handleToggleExpensePaid = (budgetId, listName, expenseId) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    handleSaveBudget(budgetId, {
      ...budget,
      [listName]: budget[listName].map((expense) =>
        (expense._id || expense.id) === expenseId
          ? { ...expense, paid: !expense.paid }
          : expense,
      ),
    });
  };

  /*Application Functionality*/
  const handleAddExpenseToBudget = (budgetId, listName, newExpense) => {
    const budget = budgets.find((budget) => budget._id === budgetId);

    const updatedBudget = {
      ...budget,
      [listName]: [
        { id: crypto.randomUUID(), ...newExpense },
        ...budget[listName],
      ],
    };

    handleSaveBudget(budgetId, updatedBudget);
  };

  const handleUpdateExpensePrice = (
    budgetId,
    listName,
    expenseId,
    newPrice,
  ) => {
    const budget = budgets.find((budget) => budget._id === budgetId);

    if (!budget) {
      console.error("Budget not found:", budgetId);
      return;
    }

    const updatedBudget = {
      ...budget,
      [listName]: budget[listName].map((expense) =>
        (expense._id || expense.id) === expenseId
          ? { ...expense, price: newPrice }
          : expense,
      ),
    };

    handleSaveBudget(budgetId, updatedBudget);
  };

  const handleDeleteBudgetCard = (budgetId) => {
    deleteBudget(budgetId)
      .then(() => {
        setBudgets(budgets.filter((budget) => budget._id !== budgetId));
      })

      .catch(console.error);
  };

  const handleDeleteExpense = (budgetId, listName, expenseId) => {
    const budget = budgets.find((budget) => budget._id === budgetId);
    if (!budget) return;

    const updatedBudget = {
      ...budget,
      [listName]: budget[listName].filter(
        (expense) => (expense._id || expense.id) !== expenseId,
      ),
    };

    handleSaveBudget(budgetId, updatedBudget);
  };

  /* Calculation Code*/

  const handleSalaryChange = (budgetId, newSalary) => {
    const budget = budgets.find((budget) => budget._id === budgetId);

    if (!budget) {
      console.error("Budget not found:", budgetId);
      return;
    }

    const updatedBudget = {
      ...budget,
      salary: newSalary,
    };

    handleSaveBudget(budgetId, updatedBudget);
  };

  const formatMoney = (value) => {
    if (value === "" || value === null || value === undefined) {
      return "";
    }

    const number = Number(value);

    if (number === 0) {
      return "";
    }

    return `$${number.toFixed(2)}`;
  };

  const calculateBudgetTotals = (budget) => {
    const utilityBills = budget?.utilityBills || [];
    const recurringBills = budget?.recurringBills || [];
    const additionalBills = budget?.additionalBills || [];

    const salary = Number(budget?.salary || 0);
    const currentBalance = Number(budget?.currentBalance || 0);

    // Total utility bills
    const totalUtilityBills = utilityBills.reduce(
      (total, bill) => total + Number(bill.price || 0),
      0,
    );

    // Total recurring subscriptions
    const totalSubscriptions = recurringBills.reduce(
      (total, bill) => total + Number(bill.price || 0),
      0,
    );

    // Total additional expenses
    const totalAdditionalBills = additionalBills.reduce(
      (total, bill) => total + Number(bill.price || 0),
      0,
    );

    // Grocery spending
    const totalGrocerySpent = (budget?.groceryItems || []).reduce(
      (total, item) => total + Number(item.price || 0),
      0,
    );

    // Train pass spending
    const totalTrainPassSpent = (budget?.trainPassItems || []).reduce(
      (total, item) => total + Number(item.price || 0),
      0,
    );

    // Car payment spending
    const totalCarPaymentSpent = (budget?.carPaymentItems || []).reduce(
      (total, item) => total + Number(item.price || 0),
      0,
    );

    // Mandatory expenses
    const totalExpenses = totalUtilityBills + totalSubscriptions;

    // Salary balance
    const salaryBalance = salary - totalExpenses;

    // Salary balance after all planned expenses
    const finalBalance = salaryBalance - totalAdditionalBills;

    // Determine which amount to deduct when checked
    const getPaidExpenseAmount = (expense) => {
      if (!expense.paid) return 0;

      const expenseName = expense.name?.trim().toLowerCase();

      switch (expenseName) {
        case "grocery":
          return totalGrocerySpent;

        case "train pass":
          return totalTrainPassSpent;

        case "car payment":
          return totalCarPaymentSpent;

        default:
          return Number(expense.price || 0);
      }
    };

    // Paid utility bills
    const paidUtilityTotal = utilityBills.reduce(
      (total, bill) => total + getPaidExpenseAmount(bill),
      0,
    );

    // Paid subscriptions
    const paidRecurringTotal = recurringBills.reduce(
      (total, bill) => total + getPaidExpenseAmount(bill),
      0,
    );

    // Paid additional expenses
    const paidAdditionalTotal = additionalBills.reduce(
      (total, bill) => total + getPaidExpenseAmount(bill),
      0,
    );

    // Total paid expenses
    const totalPaidExpenses =
      paidUtilityTotal + paidRecurringTotal + paidAdditionalTotal;

    // Actual balance after paid expenses
    const currentBalanceAfterPaid = currentBalance - totalPaidExpenses;

    return {
      totalUtilityBills,
      totalSubscriptions,
      totalAdditionalBills,
      totalGrocerySpent,
      totalTrainPassSpent,
      totalCarPaymentSpent,
      totalExpenses,
      salaryBalance,
      finalBalance,
      paidUtilityTotal,
      paidRecurringTotal,
      paidAdditionalTotal,
      totalPaidExpenses,
      currentBalanceAfterPaid,
    };
  };

  const activeBudget = budgets.find((budget) => {
    if (!budget?.startDate || !budget?.endDate) {
      return false;
    }

    const startDate = new Date(`${budget.startDate.slice(0, 10)}T00:00:00`);

    const endDate = new Date(`${budget.endDate.slice(0, 10)}T23:59:59`);

    return today >= startDate && today <= endDate;
  });

  const headerBalance =
    calculateBudgetTotals(activeBudget).currentBalanceAfterPaid;

  const balanceAfterExpense = calculateBudgetTotals(activeBudget).finalBalance;

  const renderBudgetCard = (budget, bill) => {
    const totalUtilityBills = budget.utilityBills.reduce(
      (total, bill) => total + Number(bill.price || 0),
      0,
    );

    const totalSubscriptions = budget.recurringBills.reduce(
      (total, bill) => total + Number(bill.price || 0),
      0,
    );

    const totalAdditionalBills = budget.additionalBills.reduce(
      (total, bill) => total + Number(bill.price || 0),
      0,
    );

    const totalGrocerySpent = (budget.groceryItems || []).reduce(
      (total, item) => total + Number(item.price || 0),
      0,
    );

    const totalTrainPassSpent = (budget.trainPassItems || []).reduce(
      (total, item) => total + Number(item.price || 0),
      0,
    );

    const totalCarPaymentSpent = (budget.carPaymentItems || []).reduce(
      (total, item) => total + Number(item.price || 0),
      0,
    );

    const totalExpenses = totalUtilityBills + totalSubscriptions;
    const salaryBalance = Number(budget.salary || 0) - totalExpenses;
    const finalBalance = salaryBalance - totalAdditionalBills;
    const paidUtilityTotal = budget.utilityBills.reduce((total, bill) => {
      if (!bill.paid) return total;

      const isCarPayment = bill.name?.trim().toLowerCase() === "car payment";

      const amount = isCarPayment
        ? totalCarPaymentSpent
        : Number(bill.price || 0);

      return total + amount;
    }, 0);

    const paidRecurringTotal = budget.recurringBills.reduce((total, bill) => {
      if (!bill.paid) return total;

      const isCarPayment = bill.name?.trim().toLowerCase() === "car payment";

      const amount = isCarPayment
        ? totalCarPaymentSpent
        : Number(bill.price || 0);

      return total + amount;
    }, 0);

    // const paidAdditionalTotal = budget.additionalBills.reduce(
    //   (total, bill) => total + (bill.paid ? Number(bill.price || 0) : 0),
    //   0,
    // );

    const getPreviousBudget = (currentBudget) => {
      if (!currentBudget?.startDate) return null;

      const currentStart = new Date(currentBudget.startDate);

      return (
        budgets
          .filter((budget) => {
            if (!budget || budget._id === currentBudget._id) {
              return false;
            }

            if (!budget.endDate) return false;

            return new Date(budget.endDate) < currentStart;
          })
          .sort((a, b) => new Date(b.endDate) - new Date(a.endDate))[0] || null
      );
    };

    const previousBudget = getPreviousBudget(budget);

    // const previousProjectedActualBalance = previousBudget
    //   ? Number(previousBudget.currentBalanceAfterPaid || 0)
    //   : 0;

    // const projectedBankBalance =
    //   previousProjectedActualBalance + Number(budget.salary || 0);

    // const currentBalanceAfterPaid =
    //   Number(budget.currentBalance || 0) -
    //   paidUtilityTotal -
    //   paidRecurringTotal -
    //   paidAdditionalTotal;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return (
      <>
        <MainCards
          key={budget._id}
          budget={budget}
          bill={bill}
          budgets={budgets}
          handleSaveBudget={handleSaveBudget}
          onToggleBudgetOpen={handleToggleBudgetOpen}
          handleToggleBillsOpen={handleToggleBillsOpen}
          handleToggleExtraSpendingOpen={handleToggleExtraSpendingOpen}
          onDateChange={handleDateChange}
          onAddExpenseToBudget={handleAddExpenseToBudget}
          onDeleteBudgetCard={handleDeleteBudgetCard}
          onSalaryChange={handleSalaryChange}
          onUpdateExpensePrice={handleUpdateExpensePrice}
          handleAddExpenseToBudget={handleAddExpenseToBudget}
          handleDeleteExpense={handleDeleteExpense}
          onCurrentBalanceChange={handleCurrentBalanceChange}
          onToggleExpensePaid={handleToggleExpensePaid}
          currentBalanceAfterPaid={headerBalance}
          totalUtilityBills={totalUtilityBills}
          totalSubscriptions={totalSubscriptions}
          totalExpenses={totalExpenses}
          salaryBalance={salaryBalance}
          totalAdditionalBills={totalAdditionalBills}
          finalBalance={finalBalance}
          formatMoney={formatMoney}
          onOpenBudgetModal={() => handleBudgetClick(budget)}
          onOpenBillModal={() => handleBillClick(bill)}
          onOpenExtraBillModal={() => setActiveModal("Extra Spending")}
          onDeleteModal={() => setActiveModal("delete")}
          onOpenDeleteModal={() => handleOpenDeleteModal(budget)}
          totalGrocerySpent={totalGrocerySpent}
          totalTrainPassSpent={totalTrainPassSpent}
          totalCarPaymentSpent={totalCarPaymentSpent}
          //projectedBankBalance={projectedBankBalance}
        />
      </>
    );
  };

  const renderGroceryPage = (budget) => {
    const totalGrocerySpent = (budget.groceryItems || []).reduce(
      (total, item) => total + Number(item.price || 0),
      0,
    );

    return (
      <GrocerySection
        key={budget._id}
        budgetId={budget._id}
        groceryBudget={budget.groceryBudget}
        groceryItems={budget.groceryItems || []}
        totalGrocerySpent={totalGrocerySpent}
        onGroceryBudgetChange={handleGroceryBudgetChange}
        onAddGroceryItem={handleAddGroceryItem}
        onDeleteGroceryItem={handleDeleteGroceryItem}
        formatMoney={formatMoney}
      />
    );
  };

  const renderTrainPassPage = (budget) => {
    const totalTrainPassSpent = (budget.trainPassItems || []).reduce(
      (total, item) => total + Number(item.price || 0),
      0,
    );

    return (
      <TrainPassSection
        key={budget._id}
        budgetId={budget._id}
        trainPassBudget={budget.trainPassBudget}
        trainPassItems={budget.trainPassItems || []}
        totalTrainPassSpent={totalTrainPassSpent}
        onTrainPassBudgetChange={handleTrainPassBudgetChange}
        onAddTrainPassItem={handleAddTrainPassItem}
        onDeleteTrainPassItem={handleDeleteTrainPassItem}
        formatMoney={formatMoney}
      />
    );
  };

  const renderCarPayment = (budget) => {
    const totalCarPaymentSpent = (budget.carPaymentItems || []).reduce(
      (total, item) => total + Number(item.price || 0),
      0,
    );

    return (
      <CarPaymentSection
        key={budget._id}
        budgetId={budget._id}
        carPaymentBudget={budget.carPaymentBudget}
        carPaymentItems={budget.carPaymentItems || []}
        totalCarPaymentSpent={totalCarPaymentSpent}
        onCarPaymentBudgetChange={handleCarPaymentBudgetChange}
        onAddCarPaymentItem={handleAddCarPaymentItem}
        onDeleteCarPaymentItem={handleDeleteCarPaymentItem}
        formatMoney={formatMoney}
      />
    );
  };

  return (
    <div className="page">
      <div className="page__content">
        <Header
          formatMoney={formatMoney}
          finalBalance={headerBalance}
          balanceAfterExpense={balanceAfterExpense}
          onCalculatorClick={handleCalculatorClick}
          isCalculatorOpen={activeModal === "calculator"}
        />

        <Navbar />

        <h2 className="page__title">{pageTitle}</h2>

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route
            path="/budget"
            element={
              <>
                {mainBudgets ? (
                  renderBudgetCard(mainBudgets)
                ) : (
                  <p>No active budget for the current pay period.</p>
                )}

                {draftBudgets.map(renderBudgetCard)}

                <button className="add__budget-btn" onClick={handleAddBudget}>
                  + Add New Budget
                </button>
              </>
            }
          />
          <Route
            path="/groceries"
            element={
              <>
                {mainBudgets ? (
                  renderGroceryPage(mainBudgets)
                ) : (
                  <p> No active budget.</p>
                )}
              </>
            }
          />
          {
            <Route
              path="/trainpass"
              element={
                <>
                  {mainBudgets ? (
                    renderTrainPassPage(mainBudgets)
                  ) : (
                    <p> No active budget.</p>
                  )}
                </>
              }
            />
          }
          <Route
            path="/carpaymentpage"
            element={
              <>
                {mainBudgets ? (
                  renderCarPayment(mainBudgets)
                ) : (
                  <p> No active budget.</p>
                )}
              </>
            }
          />
          <Route
            path="/history"
            element={<>{historyBudgets.map(renderBudgetCard)}</>}
          />
          <Route
            path="/upComingBudgets"
            element={<>{upComingBudgets.map(renderBudgetCard)}</>}
          />
        </Routes>
      </div>

      <Footer />

      <BudgetModal
        isOpen={activeModal === "New Budget"}
        onClose={closeModal}
        onSubmit={handleAddBudgetName}
        currentName={selectedBudget?.name}
      />
      <BillModal
        isOpen={activeModal === "bills"}
        onClose={closeModal}
        onSubmit={handleBillClick}
      />

      <ExtraBillModal
        isOpen={activeModal === "Extra Spending"}
        onClose={closeModal}
        onSubmit={handleExtraSpendingClick}
      />

      <DeleteModal
        isOpen={activeModal === "delete"}
        onClose={closeModal}
        onConfirm={handleConfirmDeleteBudget}
      />
      <CalculatorModal
        isOpen={activeModal === "calculator"}
        onClose={closeModal}
      />
    </div>
  );
}

export default App;
