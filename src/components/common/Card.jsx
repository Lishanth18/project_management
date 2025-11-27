const Card = ({
  children,
  header,
  footer,
  hoverable = false,
  noPadding = false,
  className = '',
}) => {
  const hoverClass = hoverable ? 'hover:shadow-md hover:border-primary-300 dark:hover:border-primary-600 cursor-pointer transition-all duration-200' : '';

  return (
    <div 
      className={`
        bg-white dark:bg-gray-800 
        rounded-lg shadow-sm 
        border border-gray-200 dark:border-gray-700
        ${hoverClass}
        ${className}
      `}
    >
      {header && (
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          {header}
        </div>
      )}
      
      <div className={noPadding ? '' : 'p-6'}>
        {children}
      </div>

      {footer && (
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;