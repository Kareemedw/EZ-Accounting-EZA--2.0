import { NavLink } from "react-router-dom";
import "./Dashboard.css";

function Sidebar() {
  return (
    <section className="sidebar">
      <div className="sidebar__container">
        <div className="sidebar__overview">
          <h4>Overview</h4>
          <NavLink to={"/budget"} className="sidebar__link">
            My Budget
          </NavLink>
          <NavLink to={"/upComingBudgets"} className="sidebar__link">
            Upcoming Budget
          </NavLink>
          <NavLink to={"/history"} className="sidebar__link">
            History
          </NavLink>
        </div>
        <div className="sidebar__section">
          <h4>Section</h4>
          <NavLink to={"/carpaymentpage"} className="sidebar__link">
            Car Payment
          </NavLink>
          <NavLink to={"/groceries"} className="sidebar__link">
            Grocery
          </NavLink>
        </div>
      </div>
    </section>
  );
}

export default Sidebar;
