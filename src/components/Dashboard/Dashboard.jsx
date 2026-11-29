import Sidebar from "./Sidebar";
import "./Dashboard.css";

function Dashboard() {
  return (
    <div className="content">
      <section className="dashboard">
        <div className="dashboard__container">
          <Sidebar />
          <div className="dashboard__content">
            <h2>Car Payment </h2>
            <div className="content__container">
              <div className="dashboard__card">
                <p dashboard__card-content>Budget</p>
                <input type="text" className="dashboard__card-input" />
              </div>
              <div className="dashboard__card">
                <p dashboard__card-content>Spent</p>
                <input type="text" className="dashboard__card-input" />
              </div>
            </div>
            <div className="budget__records">
              <p dashboard__card-content></p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
