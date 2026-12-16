// Create a simple website footer
function Footer() {

    // Get the current year automatically
    const year = new Date().getFullYear();

    return (

        <footer className="mt-12 border-t border-gray-200 bg-white">

            <div className="mx-auto flex max-w-7xl flex-col items-center
                justify-between gap-3 px-5 py-6 text-sm text-gray-500
                sm:flex-row">

                {/* Website copyright */}
                <p>
                    © {year} Personal Finance & Subscription Tracker
                </p>

                {/* Developer information */}
                <p>
                    Developed by Faisal Khan
                </p>

            </div>

        </footer>
    );
}

export default Footer;