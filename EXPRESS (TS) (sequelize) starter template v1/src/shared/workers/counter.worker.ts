const counterFN = async () => {
  let counter = 0;
  for (let i = 0; i < 20_000_000_000; i++) {
    counter += i;
  }
  return counter;
};

module.exports = counterFN;
