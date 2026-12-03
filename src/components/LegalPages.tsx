import { ArrowLeft, ExternalLink, FileText, Mail, ShieldCheck } from 'lucide-react';

interface LegalPageProps {
  onBack: () => void;
  onNavigateOther: () => void;
}

export function PrivacyPolicyPage({ onBack, onNavigateOther }: LegalPageProps) {
  return (
    <div className="min-h-[100dvh] w-full bg-[#160E09] text-[#F7EFE6] flex flex-col admob-banner-safe">
      {/* Android Material 3 Top App Bar */}
      <header className="sticky top-0 z-30 h-14 px-3 sm:px-6 bg-[#1F130C]/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-amber-100 hover:bg-white/10 transition-colors shrink-0"
            aria-label="Back to game"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold text-[#F7EFE6] truncate">
              Privacy Policy · Ashta Chamma
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onNavigateOther}
            className="min-h-[40px] px-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-amber-200 flex items-center gap-1.5 whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Terms</span>
          </button>
          <a
            href="/privacy-policy.html"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-amber-200/80 hover:bg-white/10"
            aria-label="Open standalone privacy policy page"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-6 pb-12 space-y-6 text-xs sm:text-sm text-amber-100/85 leading-relaxed">
        <div className="p-4 sm:p-5 rounded-3xl bg-[#22150E] border border-white/10 space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/35 text-amber-300 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-amber-300">
                PRIVACY POLICY · Ashta Chamma – అష్ట చమ్మ
              </h2>
              <p className="text-xs text-amber-200/65">Effective Date: December 3, 2026</p>
            </div>
          </div>
          <div className="pt-2 border-t border-white/10 space-y-1 text-xs">
            <div>
              <span className="text-amber-200/65">Application Name:</span>{' '}
              <strong className="text-white">Ashta Chamma</strong>
            </div>
            <div>
              <span className="text-amber-200/65">Developer:</span>{' '}
              <strong className="text-white">Bonam Maruthi Anushka</strong>
            </div>
            <div>
              <span className="text-amber-200/65">Contact Email:</span>{' '}
              <a
                href="mailto:maruthianushkabonam@gmail.com"
                className="text-amber-300 font-semibold hover:underline"
              >
                maruthianushkabonam@gmail.com
              </a>
            </div>
          </div>
        </div>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">1. Introduction</h3>
          <p>Welcome to Ashta Chamma!</p>
          <p>
            Your privacy is important to us. This Privacy Policy explains how Ashta Chamma
            (&quot;we&quot;, &quot;our&quot;, or &quot;the App&quot;) collects, uses, stores, and
            protects your information when you use our mobile application.
          </p>
          <p>
            Ashta Chamma is a traditional Indian board game designed to provide an enjoyable gaming
            experience through offline gameplay modes.
          </p>
          <p>
            By downloading, installing, or using our application, you acknowledge that you have read
            and understood this Privacy Policy.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            2. Information We Collect
          </h3>
          <p>
            To provide account management, game functionality, and advertisements, our application
            may collect or process the following categories of information.
          </p>
          <div className="p-4 rounded-2xl bg-[#1D120B] border border-white/10 space-y-3">
            <div>
              <h4 className="font-bold text-white mb-1">A. Account Information</h4>
              <p className="mb-1">When users register or log in, we may collect:</p>
              <ul className="list-disc pl-5 space-y-0.5 text-amber-100/80">
                <li>Username or display name.</li>
                <li>Email address, if provided.</li>
                <li>Mobile number, if required during registration.</li>
                <li>Authentication-related information.</li>
                <li>Unique account identifiers.</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-1">B. Game-Related Information</h4>
              <p className="mb-1">To provide game functionality, we may store:</p>
              <ul className="list-disc pl-5 space-y-0.5 text-amber-100/80">
                <li>Player profile information.</li>
                <li>Game progress and saved game information.</li>
                <li>Player statistics and game history, where supported.</li>
                <li>Game preferences and settings, where supported.</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-1">C. Device and Advertising Information</h4>
              <p className="mb-1">Our application uses Google AdMob to display advertisements.</p>
              <p className="mb-1">
                Google AdMob and its SDK may automatically collect or process certain information,
                including:
              </p>
              <ul className="list-disc pl-5 space-y-0.5 text-amber-100/80">
                <li>IP address.</li>
                <li>Advertising ID and device identifiers.</li>
                <li>Device information and operating system details.</li>
                <li>App interactions and advertising engagement.</li>
                <li>App diagnostics and performance information.</li>
                <li>
                  Information used for advertising delivery, measurement, and fraud prevention.
                </li>
              </ul>
              <p className="mt-1.5 text-amber-200/75">
                The information collected depends on the advertising SDK configuration, applicable
                consent settings, and Google&apos;s policies.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            3. How We Use Your Information
          </h3>
          <p>We use collected information for the following purposes:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>To create and manage user accounts.</li>
            <li>To authenticate users during login.</li>
            <li>To maintain user profiles.</li>
            <li>To save and retrieve supported game progress.</li>
            <li>To synchronize supported information through cloud services.</li>
            <li>To maintain game-related statistics and preferences.</li>
            <li>To improve application performance and user experience.</li>
            <li>To display advertisements through Google AdMob.</li>
            <li>To prevent unauthorized access, abuse, and fraudulent activities.</li>
            <li>To respond to user inquiries and support requests.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            4. Data Storage and Cloud Infrastructure
          </h3>
          <p>
            Ashta Chamma uses cloud-based storage for user account information and supported
            game-related information.
          </p>
          <p className="font-bold text-amber-200">
            Important: We do not use local device storage as the permanent storage location for
            user account information or saved game data.
          </p>
          <p>
            Information is stored and managed through an online database and cloud infrastructure.
          </p>
          <p>The information stored in the cloud may include:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>User account details.</li>
            <li>Username and profile information.</li>
            <li>Authentication-related account information.</li>
            <li>Supported game progress.</li>
            <li>Game statistics and history, where supported.</li>
            <li>Other information necessary to provide application functionality.</li>
          </ul>
          <p>
            Users may need an active internet connection to register, log in, retrieve cloud
            information, and synchronize supported game data.
          </p>
          <div className="p-3.5 rounded-2xl bg-[#1D120B] border border-white/10 space-y-1">
            <div className="text-amber-200/75">Our cloud database and authentication provider is:</div>
            <div>
              <strong className="text-white">Service Provider:</strong> [Insert Actual Provider Name]
            </div>
            <div>
              <strong className="text-white">Privacy Policy:</strong> [Insert Provider Privacy Policy URL]
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            5. Third-Party Services
          </h3>
          <p>Ashta Chamma uses third-party services to provide certain application features.</p>
          <div className="p-4 rounded-2xl bg-[#1D120B] border border-white/10 space-y-2">
            <h4 className="font-bold text-white">A. Google AdMob</h4>
            <p>We use Google AdMob to display advertisements within our application.</p>
            <p>Google and its advertising partners may collect or process information such as:</p>
            <ul className="list-disc pl-5 space-y-0.5">
              <li>Advertising identifiers.</li>
              <li>IP addresses.</li>
              <li>Device information.</li>
              <li>Advertising interactions.</li>
              <li>Information used for advertising measurement and fraud prevention.</li>
            </ul>
            <p>
              Advertisements may be personalized or non-personalized depending on user consent,
              applicable laws, and advertising settings.
            </p>
            <div className="space-y-1 pt-1">
              <div>
                Google Privacy Policy:{' '}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-300 underline break-all"
                >
                  https://policies.google.com/privacy
                </a>
              </div>
              <div>
                Google AdMob Information:{' '}
                <a
                  href="https://support.google.com/admob/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-300 underline break-all"
                >
                  https://support.google.com/admob/
                </a>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#1D120B] border border-white/10 space-y-1.5">
            <h4 className="font-bold text-white">
              B. Cloud Database and Authentication Services
            </h4>
            <p>
              We use an online database and authentication provider to manage user accounts and
              store supported game information.
            </p>
            <p>This service may process information necessary for:</p>
            <ul className="list-disc pl-5 space-y-0.5">
              <li>User registration.</li>
              <li>Login authentication.</li>
              <li>Account management.</li>
              <li>Cloud data storage.</li>
              <li>Retrieving and synchronizing supported game information.</li>
            </ul>
            <p>
              The applicable privacy policy of the actual service provider is available through its
              official website.
            </p>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            6. Advertising and Consent
          </h3>
          <p>Our application uses Google AdMob to display advertisements.</p>
          <p>
            Depending on applicable laws, user location, and consent preferences, advertisements may
            be personalized or non-personalized.
          </p>
          <p>
            Where legally required, we provide an appropriate consent mechanism before processing
            personal information for advertising purposes.
          </p>
          <p>
            Users may manage advertising preferences through available Google and Android privacy
            settings.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">7. Data Sharing</h3>
          <p>We do not sell users&apos; personal information.</p>
          <p>
            Information may be shared with third-party service providers only when necessary to
            provide application functionality. These may include:
          </p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Google AdMob for advertising and measurement.</li>
            <li>Cloud database providers for data storage.</li>
            <li>Authentication providers for account management.</li>
            <li>Service providers for security and technical operations.</li>
            <li>Government authorities when disclosure is required by applicable law.</li>
          </ul>
          <p>
            Third-party services handle information according to their respective privacy policies
            and applicable agreements.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">8. Data Security</h3>
          <p>
            We take reasonable technical and organizational measures to protect user information.
            Our security practices may include:
          </p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Secure authentication.</li>
            <li>Access restrictions.</li>
            <li>Secure communication protocols.</li>
            <li>Appropriate cloud database security configurations.</li>
            <li>Monitoring and protection against unauthorized access.</li>
          </ul>
          <p>
            Although we take reasonable steps to protect information, no online storage system or
            electronic transmission method can be guaranteed to be completely secure.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">9. Data Retention</h3>
          <p>
            We retain user information only for as long as necessary to provide application services
            and fulfill legitimate operational or legal requirements.
          </p>
          <p>
            When a user requests account deletion, we will take appropriate steps to delete
            associated personal information from our active systems, subject to applicable legal
            requirements.
          </p>
          <p>
            Certain information may remain temporarily in secure backups until the normal backup
            retention period expires.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">10. Account Deletion</h3>
          <p>Users have the right to request deletion of their Ashta Chamma accounts.</p>
          <p>
            Users can initiate account deletion through the account deletion option provided within
            the application.
          </p>
          <p>
            Users may also submit an account deletion request through our external webpage:
          </p>
          <div className="p-3.5 rounded-2xl bg-[#1D120B] border border-white/10">
            <strong className="text-white">Account Deletion URL:</strong> [Insert Account Deletion Webpage URL]
          </div>
          <p>
            After receiving a valid deletion request, we will process the request and delete the
            associated account information and personal data, subject to applicable legal
            obligations. If certain information must be retained for legal or security reasons, it
            will be handled in accordance with applicable requirements.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            11. Children&apos;s Privacy
          </h3>
          <p>Ashta Chamma is a general-purpose entertainment application.</p>
          <p>
            We do not knowingly collect personal information from children in violation of
            applicable privacy laws.
          </p>
          <p>
            If a parent or legal guardian believes that a child has provided personal information
            without appropriate authorization, they may contact us. We will review the request and
            take appropriate action in accordance with applicable laws and Google Play requirements.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            12. Offline Gameplay and Internet Connectivity
          </h3>
          <p>Ashta Chamma supports offline gameplay modes, including:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Playing against the computer.</li>
            <li>Playing locally with friends.</li>
          </ul>
          <p>
            Users can enjoy supported gameplay features without a continuous internet connection.
            However, certain services may require internet connectivity, including:
          </p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>User registration.</li>
            <li>Account login and authentication.</li>
            <li>Retrieving cloud-stored information.</li>
            <li>Synchronizing supported game data.</li>
            <li>Loading and displaying advertisements.</li>
          </ul>
          <p>
            The availability of offline gameplay does not mean that account information or saved
            game information is permanently stored on the user&apos;s device.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">13. User Rights</h3>
          <p>Depending on applicable laws, users may have the right to:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Request access to their personal information.</li>
            <li>Request correction of inaccurate information.</li>
            <li>Request deletion of their account and associated information.</li>
            <li>Withdraw consent where processing is based on consent.</li>
            <li>Raise concerns regarding the processing of personal information.</li>
          </ul>
          <p>Users can contact us using the contact information provided in this policy.</p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">14. External Links</h3>
          <p>
            Our application may display advertisements or links that redirect users to third-party
            websites or applications. We do not control the privacy practices or content of external
            websites. Users are encouraged to review the privacy policies of third-party websites
            before providing personal information.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            15. Changes to This Privacy Policy
          </h3>
          <p>
            We may update this Privacy Policy from time to time to reflect changes in application
            functionality, third-party services, or applicable legal requirements. Any updated
            version will be published on this page with a revised effective date. Users are
            encouraged to review this policy periodically.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            16. Contact Information
          </h3>
          <p>
            For questions, concerns, or requests related to this Privacy Policy, please contact us:
          </p>
          <div className="p-4 rounded-2xl bg-[#1D120B] border border-white/10 space-y-1.5">
            <div>
              <strong className="text-white">Application Name:</strong> Ashta Chamma – అష్ట చమ్మ
            </div>
            <div>
              <strong className="text-white">Developer:</strong> Bonam Maruthi Anushka
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <Mail className="w-4 h-4 text-amber-300 shrink-0" />
              <strong className="text-white">Email:</strong>{' '}
              <a
                href="mailto:maruthianushkabonam@gmail.com"
                className="text-amber-300 font-semibold hover:underline"
              >
                maruthianushkabonam@gmail.com
              </a>
            </div>
          </div>
          <p className="text-amber-200/80 font-medium pt-1">
            We are committed to respecting your privacy and providing a safe gaming experience.
            Thank you for playing Ashta Chamma!
          </p>
        </section>
      </main>
    </div>
  );
}

export function TermsConditionsPage({ onBack, onNavigateOther }: LegalPageProps) {
  return (
    <div className="min-h-[100dvh] w-full bg-[#160E09] text-[#F7EFE6] flex flex-col admob-banner-safe">
      {/* Android Material 3 Top App Bar */}
      <header className="sticky top-0 z-30 h-14 px-3 sm:px-6 bg-[#1F130C]/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-amber-100 hover:bg-white/10 transition-colors shrink-0"
            aria-label="Back to game"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold text-[#F7EFE6] truncate">
              Terms &amp; Conditions · Ashta Chamma
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onNavigateOther}
            className="min-h-[40px] px-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-amber-200 flex items-center gap-1.5 whitespace-nowrap"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Privacy</span>
          </button>
          <a
            href="/terms-and-conditions.html"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-amber-200/80 hover:bg-white/10"
            aria-label="Open standalone terms and conditions page"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-6 pb-12 space-y-6 text-xs sm:text-sm text-amber-100/85 leading-relaxed">
        <div className="p-4 sm:p-5 rounded-3xl bg-[#22150E] border border-white/10 space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/35 text-amber-300 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-amber-300">
                TERMS AND CONDITIONS · Ashta Chamma – అష్ట చమ్మ
              </h2>
              <p className="text-xs text-amber-200/65">Effective Date: December 3, 2026</p>
            </div>
          </div>
          <div className="pt-2 border-t border-white/10 space-y-1 text-xs">
            <div>
              <span className="text-amber-200/65">Application Name:</span>{' '}
              <strong className="text-white">Ashta Chamma</strong>
            </div>
            <div>
              <span className="text-amber-200/65">Developer:</span>{' '}
              <strong className="text-white">Bonam Maruthi Anushka</strong>
            </div>
            <div>
              <span className="text-amber-200/65">Contact Email:</span>{' '}
              <a
                href="mailto:maruthianushkabonam@gmail.com"
                className="text-amber-300 font-semibold hover:underline"
              >
                maruthianushkabonam@gmail.com
              </a>
            </div>
          </div>
        </div>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            1. Introduction and Acceptance
          </h3>
          <p>Welcome to Ashta Chamma!</p>
          <p>
            These Terms and Conditions govern your access to and use of the Ashta Chamma mobile
            application.
          </p>
          <p>
            By downloading, installing, registering for, or using the application, you agree to
            comply with these Terms and Conditions.
          </p>
          <p>If you do not agree with these terms, please discontinue using the application.</p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            2. About the Application
          </h3>
          <p>
            Ashta Chamma is a digital version of the traditional Indian board game Ashta Chamma. The
            application is designed to provide users with an entertaining gaming experience through
            supported offline game modes.
          </p>
          <p>The application may include:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Playing against the computer.</li>
            <li>Playing locally with friends.</li>
            <li>Cowrie shell throwing mechanics.</li>
            <li>Player turns and movement.</li>
            <li>Capturing opponent game pieces.</li>
            <li>Winning conditions.</li>
            <li>Sound effects and game animations.</li>
            <li>Other gameplay settings and features.</li>
          </ul>
          <p>The application is intended for entertainment and recreational purposes.</p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            3. User Registration and Accounts
          </h3>
          <p>Certain features of Ashta Chamma require users to register or log in. Users agree to:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Provide accurate information during registration.</li>
            <li>Maintain the confidentiality of their login credentials.</li>
            <li>Avoid sharing their account credentials with unauthorized individuals.</li>
            <li>Use their accounts responsibly.</li>
            <li>Notify us if they suspect unauthorized access to their accounts.</li>
          </ul>
          <p>
            Users are responsible for activities performed through their accounts, subject to
            applicable law. We reserve the right to restrict access to accounts involved in
            fraudulent, abusive, or unauthorized activities.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">4. Gameplay Rules</h3>
          <p>
            Users agree to play Ashta Chamma according to the rules and instructions provided within
            the application. Gameplay may include:
          </p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Player turn management.</li>
            <li>Cowrie shell throwing.</li>
            <li>Movement of game pieces.</li>
            <li>Capturing opponent pieces.</li>
            <li>Safe positions and special moves.</li>
            <li>Winning conditions.</li>
            <li>Other traditional game mechanics.</li>
          </ul>
          <p>
            The application may provide different game settings and supported gameplay options. We
            reserve the right to improve or modify gameplay features to maintain a smooth and
            enjoyable gaming experience.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">5. Offline Gameplay</h3>
          <p>
            Ashta Chamma supports offline gameplay. Users may play against the computer or enjoy
            local multiplayer gameplay with friends without requiring a continuous internet
            connection, subject to supported application functionality.
          </p>
          <p>
            However, internet access may be required for registration, login, account
            authentication, and cloud data synchronization.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">6. Cloud Data Storage</h3>
          <p>
            Ashta Chamma uses cloud-based infrastructure to store user account information and
            supported game-related information. Users acknowledge that:
          </p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Account information is maintained through online services.</li>
            <li>Supported game progress is stored in the cloud.</li>
            <li>An internet connection may be required to access account information.</li>
            <li>
              Cloud synchronization depends on the availability of the internet and third-party
              services.
            </li>
            <li>Cloud data availability may be temporarily affected by technical interruptions.</li>
          </ul>
          <p>
            We take reasonable measures to protect cloud-stored information in accordance with our
            Privacy Policy.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">7. Acceptable Use</h3>
          <p>Users agree not to:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Hack, modify, or exploit the application.</li>
            <li>Attempt unauthorized access to the application&apos;s systems.</li>
            <li>Reverse engineer or distribute unauthorized modified versions.</li>
            <li>Manipulate gameplay using automated tools or unauthorized methods.</li>
            <li>Interfere with the application&apos;s normal functionality.</li>
            <li>Upload malicious software through any supported feature.</li>
            <li>Use the application for unlawful activities.</li>
            <li>Attempt to access other users&apos; accounts without permission.</li>
          </ul>
          <p>Violation of these conditions may result in suspension or termination of access.</p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">8. Advertisements</h3>
          <p>Ashta Chamma uses Google AdMob to display advertisements. Users acknowledge that:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Advertisements may appear within designated areas of the application.</li>
            <li>Advertisements may be provided by third-party advertising partners.</li>
            <li>
              Clicking an advertisement may redirect users to an external website or application.
            </li>
            <li>Third-party advertisements are governed by the respective providers&apos; policies.</li>
            <li>
              We do not control all products, services, or content promoted through third-party
              advertisements.
            </li>
          </ul>
          <p>Users should exercise their own judgment when interacting with advertisements.</p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            9. Intellectual Property Rights
          </h3>
          <p>All original application materials, including:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Application branding and logo.</li>
            <li>Original graphics and visual designs.</li>
            <li>User interface and layouts.</li>
            <li>Original sound effects and animations.</li>
            <li>Application source code.</li>
            <li>Original written content.</li>
          </ul>
          <p>
            are owned by or licensed to the developer, unless otherwise stated. Users may not
            reproduce, distribute, modify, copy, or commercially exploit protected application
            materials without prior written permission.
          </p>
          <p>
            Traditional Ashta Chamma gameplay concepts and rules are not claimed as exclusive
            intellectual property by this application.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            10. Application Updates and Availability
          </h3>
          <p>
            We aim to provide a reliable and enjoyable gaming experience. However, we do not
            guarantee that the application will always be available without interruptions. We may:
          </p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Release updates and improvements.</li>
            <li>Fix bugs and technical issues.</li>
            <li>Improve application performance.</li>
            <li>Modify existing features.</li>
            <li>Temporarily suspend services for maintenance.</li>
            <li>Discontinue features when necessary.</li>
          </ul>
          <p>Users may be required to install updates to access certain application features.</p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            11. Third-Party Services
          </h3>
          <p>
            The application may use third-party services, including Google AdMob and cloud database
            or authentication providers. These services operate under their respective terms and
            privacy policies. We are not responsible for interruptions, failures, or changes caused
            by third-party services beyond our reasonable control.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            12. Limitation of Liability
          </h3>
          <p>
            Ashta Chamma is provided for entertainment purposes. To the extent permitted by
            applicable law, the developer shall not be liable for:
          </p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Temporary application interruptions.</li>
            <li>Technical errors or bugs.</li>
            <li>Temporary unavailability of cloud services.</li>
            <li>Network-related synchronization failures.</li>
            <li>Issues caused by unsupported devices or operating systems.</li>
            <li>Problems arising from third-party services.</li>
            <li>Unauthorized account access resulting from compromised user credentials.</li>
          </ul>
          <p>
            Nothing in these Terms excludes liability that cannot legally be excluded under
            applicable law.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            13. User Responsibilities
          </h3>
          <p>Users are responsible for:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Providing accurate registration information.</li>
            <li>Maintaining the confidentiality of their account credentials.</li>
            <li>Using the application appropriately.</li>
            <li>Following the gameplay instructions.</li>
            <li>Ensuring that their use of the application complies with applicable laws.</li>
            <li>Maintaining access to their registered account.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            14. Account Suspension and Termination
          </h3>
          <p>
            We reserve the right to suspend or terminate user access when necessary, including when
            users violate these Terms and Conditions, attempt to compromise application security,
            engage in fraudulent or abusive activities, attempt unauthorized access, or use the
            application for unlawful purposes.
          </p>
          <p>
            Users may request account deletion through the in-app deletion facility or the external
            account deletion webpage. Account deletion and personal information handling are
            governed by our Privacy Policy.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">15. Privacy Policy</h3>
          <p>
            Your use of Ashta Chamma is also governed by our Privacy Policy. The Privacy Policy
            explains how we collect, process, store, and protect user information.
          </p>
          <div className="p-3.5 rounded-2xl bg-[#1D120B] border border-white/10 flex items-center justify-between gap-3 flex-wrap">
            <div>
              <strong className="text-white">Privacy Policy:</strong>{' '}
              <span className="text-amber-200/75">/privacy-policy.html</span>
            </div>
            <button
              type="button"
              onClick={onNavigateOther}
              className="px-3 py-1.5 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-bold hover:bg-amber-400/25"
            >
              Read Privacy Policy
            </button>
          </div>
          <p>
            By using the application, you acknowledge that you have had the opportunity to review
            our Privacy Policy.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">16. Governing Law</h3>
          <p>
            These Terms and Conditions shall be governed by the applicable laws of India. Any
            disputes arising from the use of the application shall be subject to the jurisdiction of
            competent courts, in accordance with applicable law.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            17. Changes to These Terms and Conditions
          </h3>
          <p>
            We may update these Terms and Conditions when necessary. Updated terms will be
            published on this page with a revised effective date. Users are encouraged to review
            this page periodically.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            18. Contact Information
          </h3>
          <p>
            For questions, feedback, complaints, or concerns regarding these Terms and Conditions,
            please contact:
          </p>
          <div className="p-4 rounded-2xl bg-[#1D120B] border border-white/10 space-y-1.5">
            <div>
              <strong className="text-white">Application Name:</strong> Ashta Chamma – అష్ట చమ్మ
            </div>
            <div>
              <strong className="text-white">Developer:</strong> Bonam Maruthi Anushka
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <Mail className="w-4 h-4 text-amber-300 shrink-0" />
              <strong className="text-white">Email:</strong>{' '}
              <a
                href="mailto:maruthianushkabonam@gmail.com"
                className="text-amber-300 font-semibold hover:underline"
              >
                maruthianushkabonam@gmail.com
              </a>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-amber-300">19. Final Agreement</h3>
          <p>
            By downloading, installing, registering for, or using Ashta Chamma, you acknowledge that
            you have read, understood, and agreed to these Terms and Conditions.
          </p>
          <p className="text-amber-200 font-bold">
            Thank you for choosing Ashta Chamma! · Play • Move • Win!
          </p>
        </section>
      </main>
    </div>
  );
}
