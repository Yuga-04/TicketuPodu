function Loading({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="spinner w-12 h-12 border-4 border-border border-t-secondary rounded-full"></div>
      <p className="mt-4 text-gray-600">{text}</p>
    </div>
  );
}

export default Loading;
