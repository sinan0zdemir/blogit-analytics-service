module.exports = async (request) => {
  return {
    status: 200,
    message: "Hello from analytics edge function",
    date: new Date().toISOString(),
  };
};
