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

        for (const museum of museums) {
          const itemVersion = museum.replace('php-', '').replace(/-Win32.zip/gi, '');
          const version = itemVersion.split('.')[0] + '.' + itemVersion.split('.')[1];
          if (!versions[version]) {
            versions[version] = [];
          }
          versions[version].push(itemVersion);
        }
      } catch (err) {}
    }

    const { data } = await axios.get('https://windows.php.net/downloads/releases/releases.json');
    const releases = Object.values(data).reverse();

    for (const release of releases) {
      const version = release.version.split('.')[0] + '.' + release.version.split('.')[1];
      if (!versions[version]) {
        versions[version] = [];
      }
      versions[version].push(release.version);
    }

    try {
      const { data: html } = await axios.get(`https://windows.php.net/downloads/releases/archives/`);

      const regex = new RegExp(`php-[\\d.]+-Win32[^.]*\\.zip`, 'gi');

      const archives = (html.match(regex) || [])
        .filter((value, index, array) => array.indexOf(value) === index)
        .sort((a, b) => b.replace(/\D/g, '') - a.replace(/\D/g, ''));

      for (const archive of archives) {
        const versionMatch = archive.match(/^php-([\d.]+)-Win32/i);
        if (versionMatch && versionMatch[1]) {
          const itemVersion = versionMatch[1];
          const version = itemVersion.split('.')[0] + '.' + itemVersion.split('.')[1];
          if (!versions[version]) {
            versions[version] = [];
          }
          versions[version].push(itemVersion);
        }
      }
    } catch (err) {}
  }

  const compareVersions = (a, b) => {
    const aParts = a.split('.').map(Number);
    const bParts = b.split('.').map(Number);
    const maxLength = Math.max(aParts.length, bParts.length);

    for (let i = 0; i < maxLength; i++) {
      const aPart = aParts[i] || 0;
      const bPart = bParts[i] || 0;
      if (aPart !== bPart) {
        return aPart - bPart;
      }
    }
    return 0;
  };

  // Remover duplicatas e ordenar versões dentro de cada grupo
  for (const version in versions) {
    if (Array.isArray(versions[version])) {
      versions[version] = [...new Set(versions[version])];
      versions[version].sort(compareVersions);
    }
  }

  // Ordenar grupos de versão (decrescente - mais recente primeiro)
  const sortedVersionKeys = Object.keys(versions).sort(compareVersions);

  for (const version of sortedVersionKeys) {
    log.info(`PHP ${version} versions:`);
    for (const itemVersion of versions[version]) {
      log.print(`\t ${itemVersion}`);
    }
  }
  log.nl();
  log.info(`Run "${bin} install <version>" to install version.`);
};
