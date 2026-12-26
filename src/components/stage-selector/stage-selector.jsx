import classNames from 'classnames';
import PropTypes from 'prop-types';
import React from 'react';
import {defineMessages, intlShape, injectIntl, FormattedMessage} from 'react-intl';

import Box from '../box/box.jsx';
import ActionMenu from '../action-menu/action-menu.jsx';
import styles from './stage-selector.css';
import {isRtl} from '@turbowarp/scratch-l10n';

import backdropIcon from '../action-menu/icon--backdrop.svg';
import fileUploadIcon from '../action-menu/icon--file-upload.svg';
import paintIcon from '../action-menu/icon--paint.svg';
import surpriseIcon from '../action-menu/icon--surprise.svg';
import searchIcon from '../action-menu/icon--search.svg';

const messages = defineMessages({
    addBackdropFromLibrary: {
        id: 'gui.spriteSelector.addBackdropFromLibrary',
        description: 'Button to add a stage in the target pane from library',
        defaultMessage: 'Choose a Backdrop'
    },
    addBackdropFromPaint: {
        id: 'gui.stageSelector.addBackdropFromPaint',
        description: 'Button to add a stage in the target pane from paint',
        defaultMessage: 'Paint'
    },
    addBackdropFromSurprise: {
        id: 'gui.stageSelector.addBackdropFromSurprise',
        description: 'Button to add a random stage in the target pane',
        defaultMessage: 'Surprise'
    },
    addBackdropFromFile: {
        id: 'gui.stageSelector.addBackdropFromFile',
        description: 'Button to add a stage in the target pane from file',
        defaultMessage: 'Upload Backdrop'
    }
});

const getBackdropDataUri = backdrop => {
    if (!backdrop) return null;
    if (typeof backdrop.url === 'string') return backdrop.url;
    if (backdrop.asset && typeof backdrop.asset.encodeDataURI === 'function') {
        return backdrop.asset.encodeDataURI();
    }
    return null;
};

const StageSelector = props => {
    const {
        backdrops,
        backdropCount,
        containerRef,
        currentBackdropIndex,
        dragOver,
        fileInputRef,
        intl,
        selected,
        raised,
        receivedBlocks,
        url,
        onBackdropFileUploadClick,
        onBackdropFileUpload,
        onClick,
        onMouseEnter,
        onMouseLeave,
        onNewBackdropClick,
        onSelectBackdrop,
        onSurpriseBackdropClick,
        onEmptyBackdropClick,
        ...componentProps
    } = props;

    const hasBackdropList = Array.isArray(backdrops) && backdrops.length > 0;

    return (
        <Box
            className={classNames(styles.stageSelector, {
                [styles.isSelected]: selected,
                [styles.raised]: raised || dragOver,
                [styles.receivedBlocks]: receivedBlocks
            })}
            componentRef={containerRef}
            onClick={onClick}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            {...componentProps}
        >
            <div className={styles.header}>
                <div className={styles.headerTitle}>
                    <FormattedMessage
                        defaultMessage="Stage"
                        description="Label for the stage in the stage selector"
                        id="gui.stageSelector.stage"
                    />
                </div>
            </div>
            {hasBackdropList ? (
                <div className={styles.backdropList}>
                    {backdrops.map((backdrop, index) => {
                        const uri = getBackdropDataUri(backdrop);
                        const isCurrent = index === currentBackdropIndex;
                        const label = backdrop && backdrop.name ? backdrop.name : `${index + 1}`;
                        return (
                            <div
                                key={backdrop.assetId || backdrop.md5 || `${label}-${index}`}
                                role="button"
                                tabIndex={0}
                                aria-pressed={isCurrent}
                                className={classNames(styles.backdropItem, {
                                    [styles.selectedBackdrop]: isCurrent
                                })}
                                onClick={e => {
                                    e.stopPropagation();
                                    if (onSelectBackdrop) {
                                        onSelectBackdrop(index, e);
                                    }
                                }}
                                onKeyDown={e => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        if (onSelectBackdrop) {
                                            onSelectBackdrop(index, e);
                                        }
                                    }
                                }}
                            >
                                {uri ? (
                                    <img
                                        className={styles.backdropThumb}
                                        src={uri}
                                        alt={label}
                                        draggable={false}
                                    />
                                ) : (
                                    <div className={styles.backdropThumb} aria-hidden="true" />
                                )}
                                <span className={styles.backdropName} title={label}>
                                    {label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            ) : (
                url ? (
                    <img
                        className={styles.costumeCanvas}
                        src={url}
                        draggable={false}
                    />
                ) : null
            )}
            <div className={styles.label}>
                <FormattedMessage
                    defaultMessage="Backdrops"
                    description="Label for the backdrops in the stage selector"
                    id="gui.stageSelector.backdrops"
                />
            </div>
            <div className={styles.count}>{backdropCount}</div>
            <ActionMenu
                className={styles.addButton}
                img={backdropIcon}
                moreButtons={[
                    {
                        title: intl.formatMessage(messages.addBackdropFromFile),
                        img: fileUploadIcon,
                        onClick: onBackdropFileUploadClick,
                        fileAccept: '.svg, .png, .bmp, .jpg, .jpeg, .jfif, .webp, .gif',
                        fileChange: onBackdropFileUpload,
                        fileInput: fileInputRef,
                        fileMultiple: true
                    }, {
                        title: intl.formatMessage(messages.addBackdropFromSurprise),
                        img: surpriseIcon,
                        onClick: onSurpriseBackdropClick
                    }, {
                        title: intl.formatMessage(messages.addBackdropFromPaint),
                        img: paintIcon,
                        onClick: onEmptyBackdropClick
                    }, {
                        title: intl.formatMessage(messages.addBackdropFromLibrary),
                        img: searchIcon,
                        onClick: onNewBackdropClick
                    }
                ]}
                title={intl.formatMessage(messages.addBackdropFromLibrary)}
                tooltipPlace={isRtl(intl.locale) ? 'right' : 'left'}
                onClick={onNewBackdropClick}
            />
        </Box>
    );
};

StageSelector.propTypes = {
    backdrops: PropTypes.arrayOf(PropTypes.shape({
        asset: PropTypes.shape({
            encodeDataURI: PropTypes.func
        }),
        assetId: PropTypes.string,
        md5: PropTypes.string,
        name: PropTypes.string,
        url: PropTypes.string
    })),
    backdropCount: PropTypes.number.isRequired,
    containerRef: PropTypes.func,
    currentBackdropIndex: PropTypes.number,
    dragOver: PropTypes.bool,
    fileInputRef: PropTypes.func,
    intl: intlShape.isRequired,
    onBackdropFileUpload: PropTypes.func,
    onBackdropFileUploadClick: PropTypes.func,
    onClick: PropTypes.func,
    onEmptyBackdropClick: PropTypes.func,
    onMouseEnter: PropTypes.func,
    onMouseLeave: PropTypes.func,
    onNewBackdropClick: PropTypes.func,
    onSelectBackdrop: PropTypes.func,
    onSurpriseBackdropClick: PropTypes.func,
    raised: PropTypes.bool.isRequired,
    receivedBlocks: PropTypes.bool.isRequired,
    selected: PropTypes.bool.isRequired,
    url: PropTypes.string
};

export default injectIntl(StageSelector);