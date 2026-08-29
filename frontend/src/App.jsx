import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

import "./App.css";

const API_URL = "http://localhost:5000";

function App() {

  const [trades, setTrades] = useState([]);
  const [pulling, setPulling] = useState(false);
  const lastSyncTimeRef = useRef(null);

  const [currentPage, setCurrentPage] = useState(1);

const tradesPerPage = 50;


  // Fetch trades from backend
const fetchTrades = async () => {

    try {
         
        const response = await fetch(
            `${API_URL}/trades`
        );

        const data = await response.json();

        console.log(data)

        if (data.success) {

            setTrades(data.trades);

            lastSyncTimeRef.current = new Date().toISOString();

        }

    } catch (error) {

        console.error(
            "Failed to fetch trades:",
            error
        );

    }
};

const fetchNewTrades = async () => {

    console.log("fetchNewTrades CALLED");

    if (!lastSyncTimeRef.current) {

        console.log("No lastSyncTime");

        await fetchTrades();

        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/trades?since=${encodeURIComponent(
                lastSyncTimeRef.current
            )}`
        );

        const data = await response.json();

        console.log("Response data:", data);

        if (data.success && data.trades.length > 0) {

            setTrades((currentTrades) => [
                ...data.trades,
                ...currentTrades
            ]);

            setCurrentPage(1);

            console.log("Page reset requested");
        }

        lastSyncTimeRef.current =
            new Date().toISOString();

    } catch (error) {

        console.error(
            "Failed to fetch new trades:",
            error
        );

    }
};


  // Start trade pull
  const startPull = async () => {

    try {

      setPulling(true);

      await fetch(`${API_URL}/start-pull`, {
        method: "POST"
      });

    } catch (error) {

      console.error("Failed to start pull:", error);

      setPulling(false);
    }
  };


  // Initial data + Socket.IO
 useEffect(() => {

    const initializeDashboard = async () => {

        try {

            const response = await fetch(
                `${API_URL}/pull-status`
            );

            const data = await response.json();

            if (data.success) {
                setPulling(data.pulling);
            }

            await fetchTrades();

        } catch (error) {

            console.error(
                "Failed to initialize dashboard:",
                error
            );

        }

    };


    initializeDashboard();


    const socket = io(API_URL);


    socket.on("connect", () => {

        console.log(
            "Socket connected:",
            socket.id
        );

    });


    socket.on("pullCompleted", () => {

        console.log("Pull completed!");

        setPulling(false);

        fetchNewTrades();

    });


    socket.on("pullFailed", () => {

        console.log("Pull failed!");

        setPulling(false);

    });


    return () => {

        socket.disconnect();

    };

}, []);

// pagination logic
const totalPages = Math.ceil(
    trades.length / tradesPerPage
);

const startIndex =
    (currentPage - 1) * tradesPerPage;

const endIndex =
    startIndex + tradesPerPage;

const currentTrades =
    trades.slice(startIndex, endIndex);


  return (
    <div className="dashboard">

      <header className="header">

        <div>
          <h1>Trades Dashboard</h1>

          <p>
            Total Trades: {trades.length}
          </p>
        </div>


        <div>

          <button
            onClick={startPull}
            disabled={pulling}
          >
            {pulling
              ? "Pulling..."
              : "Start Pulling"}
          </button>

        </div>

      </header>


      <div className="status">

        {pulling
          ? "🟡 Trade pull in progress..."
          : "🟢 Ready"}

      </div>


      <div className="table-container">

        <table>

          <thead>

            <tr>
              <th>Trade ID</th>
              <th>Client</th>
              <th>Symbol</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Timestamp</th>
            </tr>

          </thead>


          <tbody>

            {currentTrades.map((trade) => (

              <tr key={trade._id}>

                <td>{trade.tradeId}</td>
                <td>{trade.client}</td>
                <td>{trade.symbol}</td>
                <td>{trade.quantity}</td>
                <td>₹{trade.price}</td>
                <td>
                  {new Date(
                    trade.timestamp
                  ).toLocaleString()}
                </td>

              </tr>

            ))}

          </tbody>

        </table>

        <div className="pagination">

    <button
        onClick={() =>
            setCurrentPage(
                (page) => Math.max(page - 1, 1)
            )
        }
        disabled={currentPage === 1}
    >
        Previous
    </button>


    <span>
        Page {currentPage} of {totalPages}
    </span>


    <button
        onClick={() =>
            setCurrentPage(
                (page) =>
                    Math.min(
                        page + 1,
                        totalPages
                    )
            )
        }
        disabled={
            currentPage === totalPages
        }
    >
        Next
    </button>

</div>

      </div>

    </div>
  );
}

export default App;