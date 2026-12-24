import React from "react";
import "../styles/notFound.css"

function NotFound() {
    return (
        <div className="not-found-container">
            <div className="not-found-content">

                <div className="error-code">404</div>

                <h1>Page Not Found</h1>

                <p>
                    Sorry, the page you're looking for doesn't exist
                    or may have been moved. Please check the URL
                    or return to the homepage.
                </p>

                <div className="not-found-actions">
                    <a href="/" className="home-btn">
                        Back to Home
                    </a>

                    <button
                        className="back-btn"
                        onClick={() => window.history.back()}
                    >
                        Go Back
                    </button>
                </div>

                <div className="error-footer">
                    Error Code: 404 | Page Not Found
                </div>

            </div>
        </div>
    );
}

export default NotFound;
