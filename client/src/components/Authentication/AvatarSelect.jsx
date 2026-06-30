import React, { useState, useEffect } from "react";

const DICEBEAR_STYLES = ['thumbs', 'initials'];

const makeDefaultAvatarUrl = (style, seed) => {
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}`;
};

const buildAvatarOptions = (seedBase, nonce = 0) => {
  const safeSeedBase = seedBase || 'ecodrive-user';
  const options = [];

  DICEBEAR_STYLES.forEach((style) => {
    for (let i = 0; i < 3; i += 1) {
      const seed = `${safeSeedBase}-${style}-${nonce}-${i}`;
      options.push({
        type: 'default',
        style,
        seed,
        url: makeDefaultAvatarUrl(style, seed),
      });
    }
  });

  return options;
};

export default function AvatarSelect(props) {

  const [nonce, setNonce] = useState(0);
  const [options, setOptions] = useState([]);
  const [selected, setSelected] = useState('');

  const seedBase = `${props.fullName || 'user'}-${props.email || 'guest'}`.toLowerCase();

  useEffect(() => {
    const nextOptions = buildAvatarOptions(seedBase, nonce);
    setOptions(nextOptions);

    if (nextOptions.length > 0) {
      setSelected(nextOptions[0].url);
      props.setState({
        type: 'default',
        style: nextOptions[0].style,
        seed: nextOptions[0].seed,
      });
    }
  }, [seedBase, nonce, props.setState]);

  const getPics = (event) => {
    event.preventDefault();
    setNonce((prev) => prev + 1);
  }

  const onClick = (event, option) => {
    event.preventDefault();
    props.setState({
      type: 'default',
      style: option.style,
      seed: option.seed,
    });
    setSelected(option.url);
  }

  const goBack = (event) => {
    event.preventDefault();
    props.setAvatar(false);
    props.setDriverCheck(true);
  }

  if (options.length > 0) {
    return (
      <div className='avatar-view'>
        <div className='avatar-inner-container'>
          <h2 className='signup-avatar'>Sign Up</h2>
          <h3 className='avatar-sub'>Select a profile picture</h3>
          <p className='avatar-sub'>Defaults are generated with DiceBear.</p>
          <div className='avatar-container'>
            <div className='inner-avatar-wrapper'>
              {options.slice(0, 3).map((option, index) => (
                <div key={index}>
                  <img
                    className={selected === option.url ? 'selected' : 'avatar-photo'}
                    alt='avatar select'
                    src={option.url}
                    id={option.url}
                    onClick={(event) => onClick(event, option)}/>
                </div>))}
            </div>
            <div className='inner-avatar-wrapper'>
              {options.slice(3, 6).map((option, index) => (
                <div key={index}>
                  <img
                    className={selected === option.url ? 'selected' : 'avatar-photo'}
                    alt='avatar select'
                    src={option.url}
                    id={option.url}
                    onClick={(event) => onClick(event, option)}/>
                </div>))}
            </div>
          </div>
          <button className='secondary-btn' onClick={getPics}>Refresh Options</button>
        </div>
        <div className='link-frame'>
          <button className='primary-btn' onClick={props.handleSubmit}>Sign Up</button>
          <button className='back-btn' onClick={goBack}><span className='back-text'>Go Back</span></button>
        </div>
      </div>
    )
  } else {
    return (
      <div className='loading-screen'>
        <h2 className='signup-avatar'>Sign Up</h2>
        <p>Preparing avatar options...</p>
      </div>
    )
  }
}
