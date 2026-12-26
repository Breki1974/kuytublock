import classNames from 'classnames';
import PropTypes from 'prop-types';
import React from 'react';
import {FormattedMessage, defineMessages} from 'react-intl';
import {connect} from 'react-redux';

import check from './check.svg';
import dropdownCaret from './dropdown-caret.svg';
import {MenuItem, Submenu} from '../menu/menu.jsx';
import {ACCENT_BLUE, ACCENT_MAP, ACCENT_PURPLE, ACCENT_RED, ACCENT_RAINBOW, Theme} from '../../lib/themes/index.js';
import {openAccentMenu, accentMenuOpen, closeSettingsMenu} from '../../reducers/menus.js';
import {setTheme} from '../../reducers/theme.js';
import {persistTheme} from '../../lib/themes/themePersistance.js';
import rainbowIcon from './tw-accent-rainbow.svg';
import styles from './settings-menu.css';

const EXTRA_ACCENT_PALETTE = {
    teal: {main: '#00a896', hover: '#007f70', soft: 'rgba(0, 168, 150, 0.16)'},
    green: {main: '#2ea043', hover: '#238636', soft: 'rgba(46, 160, 67, 0.16)'},
    amber: {main: '#d29922', hover: '#b07d14', soft: 'rgba(210, 153, 34, 0.16)'},
    slate: {main: '#6e7681', hover: '#57606a', soft: 'rgba(110, 118, 129, 0.16)'}
};

const KB_ACCENT_STYLE_ID = 'kuytublock-accent-override-style';

const syncAccentCssVars = accentId => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const extra = EXTRA_ACCENT_PALETTE[accentId];
    const mapped = ACCENT_MAP[accentId];

    const main = extra ?
        extra.main :
        (mapped && mapped.guiColors ? mapped.guiColors['looks-secondary'] : '#4c97ff');
    const hover = extra ? extra.hover : main;
    const soft = extra ? extra.soft : 'rgba(76, 151, 255, 0.16)';

    root.style.setProperty('--kb-accent', main);
    root.style.setProperty('--kb-accent-hover', hover);
    root.style.setProperty('--kb-accent-soft', soft);

    let styleEl = document.getElementById(KB_ACCENT_STYLE_ID);
    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = KB_ACCENT_STYLE_ID;
        document.head.appendChild(styleEl);
    }

    if (extra) {
        styleEl.textContent = `
            [class*="menu-bar_menu-bar"] {
                background-color: ${main} !important;
                background-image: none !important;
            }
            [class*="gui_extension-button-container"],
            [class*="stage-selector_header"],
            [class*="sprite-selector_sprite-selector"] [class*="is-selected"],
            [class*="stage-selector_stage-selector"] [class*="is-selected"] {
                background-color: ${main} !important;
                border-color: ${main} !important;
            }
            [class*="gui_tab.gui_is-selected"] {
                border-top-color: ${main} !important;
            }
            [class*="paint-editor_mode-selector"] [class*="is-selected"],
            [class*="paint-editor_button-group"] button[aria-pressed="true"] {
                background-color: ${soft} !important;
                border-color: ${main} !important;
            }
        `;
    } else {
        styleEl.textContent = '';
    }
};

const options = defineMessages({
    [ACCENT_RED]: {
        defaultMessage: 'Red',
        description: 'Name of the red color scheme, used by TurboWarp by default.',
        id: 'tw.accent.red'
    },
    [ACCENT_PURPLE]: {
        defaultMessage: 'Purple',
        description: 'Name of the purple color scheme. Matches modern Scratch.',
        id: 'tw.accent.purple'
    },
    [ACCENT_BLUE]: {
        defaultMessage: 'Blue',
        description: 'Name of the blue color scheme. Matches Scratch before the high contrast update.',
        id: 'tw.accent.blue'
    },
    teal: {
        defaultMessage: 'Teal',
        description: 'Name of the teal accent color.',
        id: 'kb.accent.teal'
    },
    green: {
        defaultMessage: 'Green',
        description: 'Name of the green accent color.',
        id: 'kb.accent.green'
    },
    amber: {
        defaultMessage: 'Amber',
        description: 'Name of the amber accent color.',
        id: 'kb.accent.amber'
    },
    slate: {
        defaultMessage: 'Slate',
        description: 'Name of the slate accent color.',
        id: 'kb.accent.slate'
    },
    [ACCENT_RAINBOW]: {
        defaultMessage: 'Rainbow',
        description: 'Name of color scheme that uses a rainbow.',
        id: 'tw.accent.rainbow'
    }
});

const icons = {
    [ACCENT_RAINBOW]: rainbowIcon
};

const ColorIcon = props => {
    if (icons[props.id]) {
        return (
            <img
                className={styles.accentIconOuter}
                src={icons[props.id]}
                draggable={false}
                alt=""
            />
        );
    }

    const mapped = ACCENT_MAP[props.id];
    const extra = EXTRA_ACCENT_PALETTE[props.id];
    const backgroundColor = mapped && mapped.guiColors ?
        mapped.guiColors['looks-secondary'] :
        (extra ? extra.main : '#4c97ff');
    const backgroundImage = mapped && mapped.guiColors ?
        mapped.guiColors['menu-bar-background-image'] :
        'none';

    return (
        <div
            className={styles.accentIconOuter}
            style={{
                backgroundColor,
                backgroundImage
            }}
        />
    );
};

ColorIcon.propTypes = {
    id: PropTypes.string
};

const AccentMenuItem = props => (
    <MenuItem onClick={props.onClick}>
        <div className={styles.option}>
            <img
                className={classNames(styles.check, {[styles.selected]: props.isSelected})}
                width={15}
                height={12}
                src={check}
                draggable={false}
            />
            <ColorIcon id={props.id} />
            <FormattedMessage {...options[props.id]} />
        </div>
    </MenuItem>
);

AccentMenuItem.propTypes = {
    id: PropTypes.string,
    isSelected: PropTypes.bool,
    onClick: PropTypes.func
};

class AccentThemeMenu extends React.Component {
    componentDidMount () {
        if (this.props.theme) {
            syncAccentCssVars(this.props.theme.accent);
        }
    }
    componentDidUpdate (prevProps) {
        if (prevProps.theme !== this.props.theme && this.props.theme) {
            syncAccentCssVars(this.props.theme.accent);
        }
    }
    render () {
        const {
            isOpen,
            isRtl,
            onChangeTheme,
            onOpen,
            theme
        } = this.props;
        return (
            <MenuItem expanded={isOpen}>
                <div
                    className={styles.option}
                    onClick={onOpen}
                >
                    <ColorIcon id={theme.accent} />
                    <span className={styles.submenuLabel}>
                        <FormattedMessage
                            defaultMessage="Accent"
                            description="Label for menu to choose accent color (eg. TurboWarp's red, Scratch's purple)"
                            id="tw.menuBar.accent"
                        />
                    </span>
                    <img
                        className={styles.expandCaret}
                        src={dropdownCaret}
                        draggable={false}
                    />
                </div>
                <Submenu place={isRtl ? 'left' : 'right'}>
                    {Object.keys(options).map(item => (
                        <AccentMenuItem
                            key={item}
                            id={item}
                            isSelected={theme.accent === item}
                            // eslint-disable-next-line react/jsx-no-bind
                            onClick={() => onChangeTheme(theme.set('accent', item))}
                        />
                    ))}
                </Submenu>
            </MenuItem>
        );
    }
}

AccentThemeMenu.propTypes = {
    isOpen: PropTypes.bool,
    isRtl: PropTypes.bool,
    onChangeTheme: PropTypes.func,
    onOpen: PropTypes.func,
    theme: PropTypes.instanceOf(Theme)
};

const mapStateToProps = state => ({
    isOpen: accentMenuOpen(state),
    isRtl: state.locales.isRtl,
    theme: state.scratchGui.theme.theme
});

const mapDispatchToProps = dispatch => ({
    onChangeTheme: theme => {
        syncAccentCssVars(theme.accent);
        dispatch(setTheme(theme));
        dispatch(closeSettingsMenu());
        persistTheme(theme);
    },
    onOpen: () => dispatch(openAccentMenu())
});

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(AccentThemeMenu);