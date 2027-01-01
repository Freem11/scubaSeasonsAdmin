import React, { ButtonHTMLAttributes, DetailedHTMLProps } from 'react';
import style from './style.module.scss';


type StandardButtonProps = DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>;

/**
 * The look of a button that uses the tokens of the room (src/styles/tokens.scss).
 * `primary` = the main action. `secondary` = an outline. `danger` = an action that removes data.
 * `quiet` = a text button for the header.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'quiet';

export type ButtonProps = {
  onClick?:   () => void
  iconLeft?:  React.ReactNode
  iconRight?: React.ReactNode
  className?: string
  children?:  React.ReactNode
  /** With no variant, the button keeps the old look (the `btn` class of spectre.css). */
  variant?:   ButtonVariant
};

export default function Button(props: ButtonProps & StandardButtonProps) {
  const { iconLeft, iconRight, className, children, variant, ...rest } = props;
  const look = variant ? `${style.themed} ${style[variant]}` : 'btn';
  return (
    <button {...rest} className={`${look} ${style.button} ${className ?? ''}`}>
      {iconLeft && (
        <i className={style.iconLeft}>
          {iconLeft}
        </i>
      )}

      {children && (
        <span className={style.label}>
          {children}
        </span>
      )}

      {iconRight && (
        <i className={style.iconRight}>
          {iconRight}
        </i>
      )}
    </button>
  );
}
