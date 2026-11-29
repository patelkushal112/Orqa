// src/components/ui/resizable-navbar.jsx

/**
 * @file resizable-navbar.jsx
 * @description A collection of reusable components for creating a responsive and animated navigation bar that changes its appearance on scroll.
 * @highlight A highly dynamic and customizable navbar system built with Framer Motion, featuring separate components for desktop and mobile layouts.
 *
 * This file exports a set of components that can be composed to build a complete navigation bar:
 * - `Navbar`: The main container that tracks scroll position and orchestrates the visibility state.
 * - `NavBody`: The container for the desktop version of the navbar, which animates its size, blur, and shadow on scroll.
 * - `NavItems`: Renders the navigation links for the desktop view with a smooth hover effect.
 * - `MobileNav`: The container for the mobile version of the navbar, with similar animations to the desktop version.
 * - `MobileNavHeader`: A simple layout component for the mobile navbar header.
 * - `MobileNavMenu`: The dropdown menu for mobile view, which animates its appearance.
 * - `MobileNavToggle`: The hamburger/close icon for toggling the mobile menu.
 * - `NavbarLogo`: A reusable component for the site logo.
 * - `NavbarButton`: A generic, styled button for use within the navbar.
 */

"use client";

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React, { useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { IconMenu2, IconX } from "@tabler/icons-react";
import { cn } from "../../lib/utils";

// ================================================================
// Navbar (Main Container)
// ================================================================

/**
 * @description The top-level container for the navbar. It tracks the page's scroll position and passes a `visible` prop to its children when the user scrolls past a certain threshold.
 * @param {object} props - The component props.
 * @param {React.ReactNode} props.children - The child components that make up the navbar (e.g., `NavBody`, `MobileNav`).
 * @param {string} props.className - Additional CSS classes to apply.
 */
export const Navbar = ({ children, className }) => {
    const ref = useRef(null);
    // `useScroll` tracks the scroll position of the viewport.
    const { scrollY } = useScroll({
        target: ref,
        offset: ["start start", "end start"],
    });
    // `visible` state determines the animated state of the navbar.
    const [visible, setVisible] = useState(false);

    // This event listener updates the `visible` state based on the scroll position.
    useMotionValueEvent(scrollY, "change", (latest) => {
        setVisible(latest > 100);
    });

    return (
        <motion.div
            ref={ref}
            className={cn("fixed inset-x-0 top-0 z-50 w-full", className)}
        >
            {/* Clones children and injects the `visible` prop into them. */}
            {React.Children.map(children, (child) =>
                React.isValidElement(child)
                    ? React.cloneElement(child, { visible })
                    : child
            )}
        </motion.div>
    );
};

// ================================================================
// NavBody (Desktop)
// ================================================================

/**
 * @description The main body for the desktop navbar. It animates its appearance based on the `visible` prop received from the `Navbar` parent.
 * @param {object} props - The component props.
 * @param {React.ReactNode} props.children - The content of the navbar (e.g., `NavbarLogo`, `NavItems`).
 * @param {string} props.className - Additional CSS classes.
 * @param {boolean} props.visible - Controls the animated state, passed from the `Navbar` parent.
 */
export const NavBody = ({ children, className, visible }) => {
    return (
        <motion.div
            // Animates properties like blur, shadow, width, and padding based on the `visible` state.
            animate={{
                backdropFilter: visible ? "blur(10px)" : "none",
                boxShadow: visible ? "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)" : "none",
                width: visible ? "80%" : "100%",
                borderRadius: visible ? "9999px" : "0px",
                border: visible ? "1px solid #e5e7eb" : "none",
                y: visible ? 8 : 0,
                paddingLeft: visible ? '24px' : '48px',
                paddingRight: visible ? '24px' : '48px',
                paddingTop: '12px',
                paddingBottom: '12px'
            }}
            transition={{ type: "spring", stiffness: 200, damping: 50 }}
            className={cn("relative z-[60] mx-auto w-full flex-row items-center justify-between hidden xl:flex bg-white", className)}
        >
            {children}
        </motion.div>
    );
};

// ================================================================
// NavItems (Desktop)
// ================================================================

/**
 * @description Renders a list of navigation items for the desktop view, with a smooth animated hover effect.
 * @param {object} props - The component props.
 * @param {Array<{name: string, onClick?: function}>} props.items - An array of navigation item objects.
 * @param {string} props.className - Additional CSS classes.
 * @param {function} props.onItemClick - A callback function triggered when any item is clicked.
 */
export const NavItems = ({ items, className, onItemClick }) => {
    const [hovered, setHovered] = useState(null);

    return (
        <motion.div
            onMouseLeave={() => setHovered(null)}
            className={cn("hidden xl:flex flex-1 flex-row items-center justify-center space-x-4 text-sm font-medium text-gray-600 font-sansation", className)}
        >
            {items.map((item, idx) => (
                <button
                    key={`link-${idx}`}
                    onMouseEnter={() => setHovered(idx)}
                    onClick={() => {
                        if (item.onClick) item.onClick();
                        if (onItemClick) onItemClick();
                    }}
                    className="relative px-3 py-2 text-gray-600 hover:text-gray-900 transition-colors duration-200"
                >
                    {/* The animated hover background. */}
                    {hovered === idx && (
                        <motion.div
                            layoutId="hovered"
                            className="absolute inset-0 h-full w-full rounded-md bg-gray-100"
                        />
                    )}
                    <span className="relative z-20">{item.name}</span>
                </button>
            ))}
        </motion.div>
    );
};

// ================================================================
// Mobile Navigation Components
// ================================================================

/**
 * @description The main container for the mobile navbar, with animations similar to the desktop `NavBody`.
 */
export const MobileNav = ({ children, className, visible }) => {
    return (
        <motion.div
            animate={{
                backdropFilter: visible ? "blur(10px)" : "none",
                boxShadow: visible ? "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)" : "none",
                width: visible ? "95%" : "100%",
                borderRadius: visible ? "9999px" : "0px",
                border: visible ? "1px solid #e5e7eb" : "none",
                y: visible ? 8 : 0,
                paddingLeft: visible ? '16px' : '24px',
                paddingRight: visible ? '16px' : '24px',
                paddingTop: '12px',
                paddingBottom: '12px'
            }}
            transition={{ type: "spring", stiffness: 200, damping: 50 }}
            className={cn("relative z-50 mx-auto flex w-full flex-col items-center justify-between xl:hidden bg-white", className)}
        >
            {children}
        </motion.div>
    );
};

/**
 * @description A flex container for the header of the mobile navbar (e.g., logo and toggle button).
 */
export const MobileNavHeader = ({ children, className }) => {
    return (
        <div className={cn("flex w-full flex-row items-center justify-between", className)}>
            {children}
        </div>
    );
};

/**
 * @description The animated dropdown menu for the mobile navbar.
 */
export const MobileNavMenu = ({ children, className, isOpen }) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                    className={cn("absolute inset-x-0 top-16 z-50 flex w-full flex-col items-start justify-start gap-4 rounded-lg bg-white px-4 py-8 shadow-lg border border-gray-200", className)}
                >
                    {children}
                </motion.div>
            )}
        </AnimatePresence>
    );
};

/**
 * @description The toggle button (hamburger/close icon) for the mobile menu.
 */
export const MobileNavToggle = ({ isOpen, onClick }) => {
    return isOpen ? (
        <IconX className="text-gray-600 cursor-pointer w-6 h-6" onClick={onClick} />
    ) : (
        <IconMenu2 className="text-gray-600 cursor-pointer w-6 h-6" onClick={onClick} />
    );
};

// ================================================================
// Generic Navbar Components
// ================================================================

/**
 * @description A reusable component for displaying the logo in the navbar.
 */
export const NavbarLogo = ({ src, alt, name, onClick }) => {
    return (
        <button
            onClick={onClick}
            className="flex items-center space-x-2 text-lg font-semibold text-gray-900"
        >
            <img src={src} alt={alt} className="h-8 w-auto" />
            <span>{name}</span>
        </button>
    );
};

/**
 * @description A generic, styled button for use within the navbar, with different visual variants.
 */
export const NavbarButton = ({
    children,
    className,
    variant = "primary",
    onClick,
    ...props
}) => {
    const variantStyles = {
        primary: "bg-gray-900 text-white hover:bg-gray-800",
        secondary: "text-gray-600 hover:text-gray-900",
        purple: "bg-purple-600 text-white hover:bg-purple-700",
    };

    return (
        <button
            onClick={onClick}
            className={cn("px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200", variantStyles[variant], className)}
            {...props}
        >
            {children}
        </button>
    );
};
