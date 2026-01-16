import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function PublicNavbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    return (
        <header className="landing-navbar">
            <div className="landing-nav-container">
                {/* Logo */}
                <a href="#home" className="landing-logo">
                    <span role="img" aria-label="book">
                        📚
                    </span>{' '}
                    Swyam Square
                </a>

                {/* Mobile Menu Toggle */}
                <button
                    className="menu-toggle visible-mobile"
                    onClick={toggleMenu}
                    aria-label="Toggle navigation"
                    style={{ color: '#333' }}
                >
                    {isMenuOpen ? '✕' : '☰'}
                </button>

                {/* Navigation Links */}
                <nav className={`landing-nav-links ${isMenuOpen ? 'open' : ''}`}>
                    <a href="#home" onClick={() => setIsMenuOpen(false)}>Home</a>
                    <a href="#facilities" onClick={() => setIsMenuOpen(false)}>Facilities</a>
                    <a href="#rules" onClick={() => setIsMenuOpen(false)}>Rules</a>
                    <a href="#location" onClick={() => setIsMenuOpen(false)}>Location</a>
                    <Link to="/contact" onClick={() => setIsMenuOpen(false)}>Contact</Link>

                    {/* Mobile Only Buttons */}
                    <div className="landing-nav-buttons visible-mobile" style={{ flexDirection: 'column', marginTop: '1rem' }}>
                        <Link to="/login" className="btn-secondary" onClick={() => setIsMenuOpen(false)} style={{ display: 'block', textAlign: 'center' }}>
                            Login
                        </Link>
                        <Link to="/register" className="btn-primary" onClick={() => setIsMenuOpen(false)} style={{ display: 'block', textAlign: 'center' }}>
                            Student Registration
                        </Link>
                    </div>
                </nav>

                {/* Desktop Buttons */}
                <div className="landing-nav-buttons hidden-mobile">
                    <Link to="/login" className="btn-secondary">
                        Login
                    </Link>
                    <Link to="/register" className="btn-primary">
                        Student Registration
                    </Link>
                </div>
            </div>
        </header>
    );
}
