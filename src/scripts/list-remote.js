const axios = require('axios');

module.exports = async () => {
  const { platform } = process;

  log.print('Searching for PHP versions...');

  const versions = [];
  if (platform === 'win32') {
    for (let index = 5; index < 10; index++) {
      try {
        const { data: html } = await axios.get(`https://museum.php.net/php${index}`);
        const regex = new RegExp(`php-${index}[\\d|.]*?-Win32.zip`, 'gi');

        const museums = (html.match(regex) || [])
          .filter((value, index, array) => array.indexOf(value) === index)
          .sort((a, b) => b.replace(/\D/g, '') - a.replace(/\D/g, ''));
        if (museums.length > 0) {
          versions[index] = [];
        }

        for (const museum of museums) {
          const itemVersion = museum.replace('php-', '').replace(/-Win32.zip/gi, '');
          versions[index].push(itemVersion);
        }
      } catch (err) {}
    }
  }

  const { data } = await axios.get('https://windows.php.net/downloads/releases/releases.json');
  const releases = Object.values(data).reverse();

  for (const release of releases) {
    const version = release.version.split('.')[0];
    if (!versions[version]) {
      versions[version] = [];
    }
    versions[version].push(release.version);
  }

  for (const version in versions) {
    log.info(`PHP ${version} versions:`);
    for (const itemVersion of versions[version]) {
      log.print(`\t ${itemVersion}`);
    }
  }
  log.nl();
  log.info(`Run "${bin} install <version>" to install version.`);
};
