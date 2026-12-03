const React = require('react');
const { View } = require('react-native');

const methods = {
  close: () => {},
  openLeft: () => {},
  openRight: () => {},
  reset: () => {},
};

const value = { value: 0 };

const Swipeable = React.forwardRef(function Swipeable(
  { children, renderRightActions, renderLeftActions, childrenContainerStyle },
  ref
) {
  React.useImperativeHandle(ref, () => methods);
  return React.createElement(
    View,
    null,
    renderLeftActions ? renderLeftActions(value, value, methods) : null,
    React.createElement(View, { style: childrenContainerStyle }, children),
    renderRightActions ? renderRightActions(value, value, methods) : null
  );
});

module.exports = { __esModule: true, default: Swipeable };
