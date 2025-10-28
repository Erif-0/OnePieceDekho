import Link from 'next/link';
import Head from 'next/head';

export default function Landing() {
  return (
    <>
      <Head>
        <title>One Piece Dekho - Streamlined One Piece Viewing Experience</title>
        <meta name="description" content="One Piece Dekho uses a mix of One Pace and regular episodes edited by me. Fastest way to experience what the One Piece Anime has to offer." />
      </Head>
      <div className="landing-container">
      <img className="video-bg"
         src="/static/Background.gif"  />
  

      <div className="content-container">
        <img 
          src="/static/logo.svg" 
          alt="Logo" 
          className="logo"
        />
        
        <h1 className="title">
          Streamlined <span className="highlight">One Piece</span> Viewing Experience
        </h1>
        
        <p className="subtext">
          One Piece Dekho uses a mix of One Pace and regular episodes edited by me. Fastest way to experience what the One Piece Anime has to offer.
        </p>

        <div className="button-container">
          <Link href="/watch" className="button primary-button">Start watching</Link>
          <a 
            href="https://erif-0.github.io/OnePieceGuide/" 
            className="button secondary-button"
          >
            GUIDE
          </a>
        </div>
      </div>
    </div>
    </>
  );
}
