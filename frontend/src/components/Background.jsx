import "../styles/background.css";

const Background = ({ children }) => {
    return (
        <div className="app-background">
            <div className="stars-container" aria-hidden="true">
                <div id="stars"></div>
                <div id="stars2"></div>
                <div id="stars3"></div>
            </div>

            <main className="app-content">
                {children}
            </main>
        </div>
    );
};

export default Background;