import styled from 'styled-components';

/** Full width across the top of the page, cancelling the dashboard container's padding. */
export const Banner = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({theme}) => `${theme.spacing.scale200} ${theme.spacing.scale300}`};
  align-items: flex-start;
  margin: ${({theme}) =>
    `-${theme.spacing.scale500} -${theme.spacing.scale500} ${theme.spacing.scale500}`};
  padding: ${({theme}) => `${theme.spacing.scale300} ${theme.spacing.scale500}`};
  background: #fff8e1;
  border-bottom: 1px solid #f0d27a;
  color: #3d2c00;
  font-size: 14px;
  line-height: 1.5;
`;

export const Message = styled.div`
  flex: 1 1 320px;

  p {
    margin: 0;
  }

  ul + p {
    margin-top: 4px;
  }

  code {
    padding: 0 4px;
    border-radius: 4px;
    background: #fdeeb5;
    font-size: 13px;
    word-break: break-all;
  }
`;

/** The two ways to switch: a pasted snippet, or the customer's own code. */
export const Ways = styled.ul`
  margin: 4px 0 0;
  padding-left: 18px;
  list-style: disc;
`;

export const Icon = styled.span`
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #e0a800;
  color: #fff;
  font-weight: 700;
  font-size: 13px;
`;

export const Actions = styled.div`
  display: flex;
  flex: none;
  gap: ${({theme}) => theme.spacing.scale300};
  align-items: center;
`;

export const Action = styled.a`
  padding: 6px 12px;
  border-radius: 6px;
  background: ${({theme}) => theme.colors.surfacePrimaryDefault};
  color: #fff;
  font-weight: 600;
  font-size: 13px;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
`;

export const Dismiss = styled.button`
  padding: 6px 4px;
  border: none;
  background: none;
  color: #6b5200;
  font: inherit;
  font-size: 13px;
  text-decoration: underline;
  cursor: pointer;

  &:disabled {
    cursor: default;
    opacity: 0.6;
  }
`;
