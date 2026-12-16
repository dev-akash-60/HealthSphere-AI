/*import { motion, useReducedMotion } from "framer-motion";

const PageTransition = ({ children }) => {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            initial={{
                opacity: 0,
                y: shouldReduceMotion ? 0 : 25,
                filter: shouldReduceMotion ? "blur(0px)" : "blur(8px)"
            }}
            animate={{
                opacity: 1,
                y: 0,
                filter: "blur(0px)"
            }}
            exit={{
                opacity: 0,
                y: shouldReduceMotion ? 0 : -15,
                filter: shouldReduceMotion ? "blur(0px)" : "blur(5px)"
            }}
            transition={{
                duration: shouldReduceMotion ? 0.15 : 0.6,
                ease: [0.22, 1, 0.36, 1]
            }}
            style={{
                width: "100%",
                minHeight: "100vh"
            }}
        >
            {children}
        </motion.div>
    );
};

export default PageTransition;*/

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { useLocation } from "react-router-dom";

import {
    Activity,
    Brain,
    HeartPulse,
    ShieldCheck,
    Stethoscope
} from "lucide-react";
import "../styles/pageTransition.css";

gsap.registerPlugin(useGSAP);

const PageTransition = ({ children }) => {
    const location = useLocation();

    const stairParentRef = useRef(null);
    const pageRef = useRef(null);

    /*useGSAP(
        () => {
            const stairs = stairParentRef.current?.querySelectorAll(".hs-stair");

            if (!stairs?.length || !pageRef.current) return;

            const timeline = gsap.timeline();

            // Reset overlay before every route transition
            gsap.set(stairParentRef.current, {
                display: "block",
                visibility: "visible",
            });

            gsap.set(stairs, {
                y: "0%",
                height: "100%",
            });

            gsap.set(pageRef.current, {
                opacity: 1,
                scale: 1,
            });

            // Stairs rise from the bottom
            timeline.from(stairs, {
                height: "0%",
                duration: 0.65,
                stagger: {
                    amount: -0.25,
                },
                ease: "power3.inOut",
            });

            // Reveal the new page
            timeline.to(stairs, {
                y: "100%",
                duration: 0.7,
                stagger: {
                    amount: -0.25,
                },
                ease: "power3.inOut",
            });

            // Hide overlay
            timeline.set(stairParentRef.current, {
                display: "none",
                visibility: "hidden",
            });

            // Reset stairs for the next route
            timeline.set(stairs, {
                y: "100%",
            });

            // Reveal page content
            timeline.fromTo(
                pageRef.current,
                {
                    opacity: 0,
                    scale: 1.025,
                },
                {
                    opacity: 1,
                    scale: 1,
                    duration: 0.55,
                    ease: "power2.out",
                },
                "-=0.35"
            );

            return () => {
                timeline.kill();
            };
        },
        {
            dependencies: [location.pathname],
            scope: stairParentRef,
        }
    );*/

    useGSAP(
        () => {
            const stairs = stairParentRef.current?.querySelectorAll(".stair");

            if (!stairs?.length || !pageRef.current) return;

            const timeline = gsap.timeline();

            gsap.set(stairParentRef.current, {
                display: "block",
                visibility: "visible",
            });

            gsap.set(stairs, {
                y: "-100%",
                height: "100%",
            });

            gsap.set(pageRef.current, {
                opacity: 0,
                scale: 1.03,
            });

            // Panels enter from the top
            timeline.to(stairs, {
                y: "0%",
                duration: 0.7,
                stagger: {
                    amount: 0.3,
                },
                ease: "power4.inOut",
            });

            // Panels move downward to reveal the new page
            timeline.to(stairs, {
                y: "100%",
                duration: 0.7,
                stagger: {
                    each: 0.07,
                    from: "start",
                },
                ease: "power2.inOut",
                force3D: true,
            });

            // Hide the overlay
            timeline.set(stairParentRef.current, {
                display: "none",
                visibility: "hidden",
            });

            // Reset panels above the screen
            timeline.set(stairs, {
                y: "-100%",
            });

            // Reveal page content
            timeline.to(
                pageRef.current,
                {
                    opacity: 1,
                    scale: 1,
                    duration: 0.5,
                    ease: "power2.out",
                },
                "-=0.1"
            );

            return () => timeline.kill();
        },
        {
            dependencies: [location.pathname],
            scope: stairParentRef,
        }
    );
    /*
    useGSAP(
        () => {
            const stairs = stairParentRef.current?.querySelectorAll(".stair");
            const page = pageRef.current;
            const overlay = stairParentRef.current;

            if (!stairs?.length || !page || !overlay) return;

            // Always make the page visible before starting
            gsap.set(page, {
                opacity: 1,
                scale: 1,
                clearProps: "transform",
            });

            gsap.set(overlay, {
                display: "block",
                visibility: "visible",
            });

            gsap.set(stairs, {
                y: "-100%",
                height: "100%",
            });

            const timeline = gsap.timeline({
                onComplete: () => {
                    gsap.set(overlay, {
                        display: "none",
                        visibility: "hidden",
                    });

                    gsap.set(page, {
                        opacity: 1,
                        scale: 1,
                    });
                },
            });

            timeline.to(stairs, {
                y: "0%",
                duration: 0.7,
                stagger: {
                    amount: 0.3,
                },
                ease: "power4.inOut",
            });

            timeline.to(stairs, {
                y: "100%",
                duration: 0.7,
                stagger: {
                    each: 0.07,
                    from: "start",
                },
                ease: "power2.inOut",
            });

            timeline.set(stairs, {
                y: "-100%",
            });

            timeline.to(
                page,
                {
                    opacity: 1,
                    scale: 1,
                    duration: 0.5,
                    ease: "power2.out",
                },
                "-=0.1"
            );

            return () => {
                timeline.kill();

                // Never leave the incoming page invisible
                gsap.set(page, {
                    opacity: 1,
                    scale: 1,
                });

                gsap.set(overlay, {
                    display: "none",
                    visibility: "hidden",
                });
            };
        },
        {
            dependencies: [location.pathname],
            scope: stairParentRef,
            revertOnUpdate: true,
        }
    );*/


    return (
        <div className="hs-page-transition">

            {/* STAIR TRANSITION OVERLAY */}
            <div
                ref={stairParentRef}
                className="hs-stair-parent"
                aria-hidden="true"
            >
               {/* <div className="hs-stair-container">
                    <div className="hs-stair hs-stair-one" />
                    <div className="hs-stair hs-stair-two" />
                    <div className="hs-stair hs-stair-three" />
                    <div className="hs-stair hs-stair-four" />
                    <div className="hs-stair hs-stair-five" />
                </div>

                <div className="hs-stair-brand">
                    <span>HEALTHSPHERE</span>
                    <strong>AI</strong>
                </div>*/}
                <div className="hs-stair-container">

                   <div className="stair hs-stair-panel panel-one bg-black">
                        <HeartPulse size={38} />
                        <span>HEALTH</span>
                    </div>

                    <div className="stair hs-stair-panel panel-two">
                        <Brain size={38} />
                        <span>AI INTELLIGENCE</span>
                    </div>

                    <div className="stair hs-stair-panel panel-three">
                        <Activity size={38} />
                        <span>DIAGNOSTICS</span>
                    </div>

                    <div className="stair hs-stair-panel panel-four">
                        <Stethoscope size={38} />
                        <span>CARE</span>
                    </div>

                    <div className="stair hs-stair-panel panel-five">
                        <ShieldCheck size={38} />
                        <span>WELLNESS</span>
                    </div>

                    
                </div>
            </div>

            {/* PAGE CONTENT */}
            <div ref={pageRef} className="hs-transition-page">
                {children}
            </div>

        </div>
    );
};

export default PageTransition;
