export const SUPPORTED_LOCALES = [
  'en',
  'zh-CN',
  'es',
  'ja',
  'ko',
  'pt-BR',
  'de',
  'fr',
  'ru'
]

export const MESSAGES = {
  en: {
    'notify.applied.title': 'Keep History After /clear applied',
    'notify.applied.body': 'Patched Orca v{version}. Reload Orca (Ctrl+R / Cmd+R) to activate it.',
    'notify.incompatible.title': 'Keep History After /clear paused',
    'notify.incompatible.body': 'Orca v{version} did not match the expected code or version. No files were modified.',
    'notify.applyFailed.title': 'Keep History After /clear failed',
    'notify.applyFailed.fallback': 'Could not apply patch. Check plugin logs for details.',
    'notify.reverted.title': 'Keep History After /clear reverted',
    'notify.reverted.body': 'Restored original Orca v{version} files. Reload Orca (Ctrl+R / Cmd+R) to apply.',
    'notify.revertFailed.title': 'Keep History After /clear revert failed',
    'notify.revertFailed.fallback': 'Could not restore original files. Check plugin logs for details.',
    'command.apply.done': 'Applied patch to Orca v{version}. Reload Orca (Ctrl+R / Cmd+R) to activate.',
    'command.apply.already': 'Patch is already applied to Orca v{version}.',
    'command.apply.failed': 'Could not apply patch: {reason}',
    'command.revert.done': 'Restored original Orca v{version} files. Reload Orca (Ctrl+R / Cmd+R) to apply.',
    'command.revert.already': 'Orca v{version} is already using its original files.',
    'command.revert.failed': 'Could not revert patch: {reason}',
    'command.status.error': 'Status: {state} — {reason}',
    'command.status.applied': 'Applied (history stays visible after /clear)',
    'command.status.unpatched': 'Original Orca files (unpatched)',
    'command.status.partial': 'Partially patched',
    'command.status.summary': 'Orca v{version}: {label}. Verified backup: {backup}.',
    'state.notFound': 'not-found',
    'state.incompatible': 'incompatible',
    'state.syntaxError': 'syntax-error',
    'state.backupError': 'backup-error',
    'state.writeError': 'write-error',
    'error.unsupportedVersion': 'Unsupported Orca version "{version}" (requires >={min} and <{max}). No files were modified.',
    'error.codeMismatch': 'Orca v{version} does not match the expected renderer code. No files were modified.',
    'error.matchCounts': '(notices={notices}, client={client}, ambiguous={ambiguous})',
    'error.markerMissing': 'Replacement did not produce the expected patch marker. Aborted with no changes.',
    'error.resourcesNotFound': 'Could not locate the Orca installation resources directory.',
    'error.assetsNotFound': 'Could not find app.asar.unpacked/out/renderer/assets inside Orca.',
    'common.yes': 'yes',
    'common.no': 'no'
  },
  'zh-CN': {
    'notify.applied.title': 'Keep History After /clear 已应用',
    'notify.applied.body': '已为 Orca v{version} 应用补丁。请重新加载 Orca（Ctrl+R / Cmd+R）以生效。',
    'notify.incompatible.title': 'Keep History After /clear 已暂停',
    'notify.incompatible.body': 'Orca v{version} 与预期代码或版本不匹配。未修改任何文件。',
    'notify.applyFailed.title': 'Keep History After /clear 应用失败',
    'notify.applyFailed.fallback': '无法应用补丁。请查看插件日志了解详情。',
    'notify.reverted.title': 'Keep History After /clear 已还原',
    'notify.reverted.body': '已还原 Orca v{version} 的原始文件。请重新加载 Orca（Ctrl+R / Cmd+R）以生效。',
    'notify.revertFailed.title': 'Keep History After /clear 还原失败',
    'notify.revertFailed.fallback': '无法还原原始文件。请查看插件日志了解详情。',
    'command.apply.done': '已为 Orca v{version} 应用补丁。请重新加载 Orca（Ctrl+R / Cmd+R）以生效。',
    'command.apply.already': 'Orca v{version} 已应用该补丁。',
    'command.apply.failed': '无法应用补丁：{reason}',
    'command.revert.done': '已还原 Orca v{version} 的原始文件。请重新加载 Orca（Ctrl+R / Cmd+R）以生效。',
    'command.revert.already': 'Orca v{version} 当前已在使用原始文件。',
    'command.revert.failed': '无法还原补丁：{reason}',
    'command.status.error': '状态：{state} — {reason}',
    'command.status.applied': '已应用（/clear 后仍保留历史记录）',
    'command.status.unpatched': 'Orca 原始文件（未打补丁）',
    'command.status.partial': '部分已打补丁',
    'command.status.summary': 'Orca v{version}：{label}。已验证备份：{backup}。',
    'state.notFound': '未找到',
    'state.incompatible': '不兼容',
    'state.syntaxError': '语法错误',
    'state.backupError': '备份错误',
    'state.writeError': '写入错误',
    'error.unsupportedVersion': '不支持的 Orca 版本“{version}”（需要 >={min} 且 <{max}）。未修改任何文件。',
    'error.codeMismatch': 'Orca v{version} 与预期的渲染器代码不匹配。未修改任何文件。',
    'error.matchCounts': '（通知={notices}，客户端={client}，歧义={ambiguous}）',
    'error.markerMissing': '替换未生成预期的补丁标记。已中止，未做任何更改。',
    'error.resourcesNotFound': '无法定位 Orca 安装的 resources 目录。',
    'error.assetsNotFound': '在 Orca 中找不到 app.asar.unpacked/out/renderer/assets。',
    'common.yes': '是',
    'common.no': '否'
  },
  es: {
    'notify.applied.title': 'Keep History After /clear aplicado',
    'notify.applied.body': 'Se parcheó Orca v{version}. Recarga Orca (Ctrl+R / Cmd+R) para activarlo.',
    'notify.incompatible.title': 'Keep History After /clear en pausa',
    'notify.incompatible.body': 'Orca v{version} no coincide con el código o la versión esperados. No se modificó ningún archivo.',
    'notify.applyFailed.title': 'Keep History After /clear ha fallado',
    'notify.applyFailed.fallback': 'No se pudo aplicar el parche. Revisa los registros del plugin para más detalles.',
    'notify.reverted.title': 'Keep History After /clear revertido',
    'notify.reverted.body': 'Se restauraron los archivos originales de Orca v{version}. Recarga Orca (Ctrl+R / Cmd+R) para aplicarlo.',
    'notify.revertFailed.title': 'Error al revertir Keep History After /clear',
    'notify.revertFailed.fallback': 'No se pudieron restaurar los archivos originales. Revisa los registros del plugin para más detalles.',
    'command.apply.done': 'Parche aplicado a Orca v{version}. Recarga Orca (Ctrl+R / Cmd+R) para activarlo.',
    'command.apply.already': 'El parche ya está aplicado en Orca v{version}.',
    'command.apply.failed': 'No se pudo aplicar el parche: {reason}',
    'command.revert.done': 'Archivos originales de Orca v{version} restaurados. Recarga Orca (Ctrl+R / Cmd+R) para aplicarlo.',
    'command.revert.already': 'Orca v{version} ya está usando sus archivos originales.',
    'command.revert.failed': 'No se pudo revertir el parche: {reason}',
    'command.status.error': 'Estado: {state} — {reason}',
    'command.status.applied': 'Aplicado (el historial sigue visible tras /clear)',
    'command.status.unpatched': 'Archivos originales de Orca (sin parchear)',
    'command.status.partial': 'Parcheado parcialmente',
    'command.status.summary': 'Orca v{version}: {label}. Copia verificada: {backup}.',
    'state.notFound': 'no encontrado',
    'state.incompatible': 'incompatible',
    'state.syntaxError': 'error de sintaxis',
    'state.backupError': 'error de copia de seguridad',
    'state.writeError': 'error de escritura',
    'error.unsupportedVersion': 'Versión de Orca no compatible «{version}» (requiere >={min} y <{max}). No se modificó ningún archivo.',
    'error.codeMismatch': 'Orca v{version} no coincide con el código del renderer esperado. No se modificó ningún archivo.',
    'error.matchCounts': '(avisos={notices}, cliente={client}, ambiguos={ambiguous})',
    'error.markerMissing': 'El reemplazo no generó la marca de parche esperada. Se canceló sin cambios.',
    'error.resourcesNotFound': 'No se pudo localizar el directorio resources de la instalación de Orca.',
    'error.assetsNotFound': 'No se encontró app.asar.unpacked/out/renderer/assets dentro de Orca.',
    'common.yes': 'sí',
    'common.no': 'no'
  },
  ja: {
    'notify.applied.title': 'Keep History After /clear を適用しました',
    'notify.applied.body': 'Orca v{version} にパッチを適用しました。有効にするには Orca を再読み込みしてください（Ctrl+R / Cmd+R）。',
    'notify.incompatible.title': 'Keep History After /clear を一時停止しました',
    'notify.incompatible.body': 'Orca v{version} は想定されたコードまたはバージョンと一致しませんでした。ファイルは変更されていません。',
    'notify.applyFailed.title': 'Keep History After /clear の適用に失敗しました',
    'notify.applyFailed.fallback': 'パッチを適用できませんでした。詳細はプラグインのログを確認してください。',
    'notify.reverted.title': 'Keep History After /clear を元に戻しました',
    'notify.reverted.body': 'Orca v{version} の元のファイルを復元しました。反映するには Orca を再読み込みしてください（Ctrl+R / Cmd+R）。',
    'notify.revertFailed.title': 'Keep History After /clear の復元に失敗しました',
    'notify.revertFailed.fallback': '元のファイルを復元できませんでした。詳細はプラグインのログを確認してください。',
    'command.apply.done': 'Orca v{version} にパッチを適用しました。有効にするには Orca を再読み込みしてください（Ctrl+R / Cmd+R）。',
    'command.apply.already': 'Orca v{version} にはすでにパッチが適用されています。',
    'command.apply.failed': 'パッチを適用できませんでした: {reason}',
    'command.revert.done': 'Orca v{version} の元のファイルを復元しました。反映するには Orca を再読み込みしてください（Ctrl+R / Cmd+R）。',
    'command.revert.already': 'Orca v{version} はすでに元のファイルを使用しています。',
    'command.revert.failed': 'パッチを元に戻せませんでした: {reason}',
    'command.status.error': '状態: {state} — {reason}',
    'command.status.applied': '適用済み（/clear 後も履歴が表示されます）',
    'command.status.unpatched': 'Orca の元のファイル（未適用）',
    'command.status.partial': '一部適用済み',
    'command.status.summary': 'Orca v{version}: {label}。検証済みバックアップ: {backup}。',
    'state.notFound': '見つかりません',
    'state.incompatible': '非互換',
    'state.syntaxError': '構文エラー',
    'state.backupError': 'バックアップエラー',
    'state.writeError': '書き込みエラー',
    'error.unsupportedVersion': '未対応の Orca バージョン「{version}」です（>={min} かつ <{max} が必要）。ファイルは変更されていません。',
    'error.codeMismatch': 'Orca v{version} は想定されたレンダラーコードと一致しません。ファイルは変更されていません。',
    'error.matchCounts': '（通知={notices}、クライアント={client}、あいまい={ambiguous}）',
    'error.markerMissing': '置換で想定されたパッチマーカーが生成されませんでした。変更せずに中止しました。',
    'error.resourcesNotFound': 'Orca の resources ディレクトリが見つかりませんでした。',
    'error.assetsNotFound': 'Orca 内に app.asar.unpacked/out/renderer/assets が見つかりませんでした。',
    'common.yes': 'あり',
    'common.no': 'なし'
  },
  ko: {
    'notify.applied.title': 'Keep History After /clear 적용됨',
    'notify.applied.body': 'Orca v{version}에 패치를 적용했습니다. 활성화하려면 Orca를 다시 로드하세요(Ctrl+R / Cmd+R).',
    'notify.incompatible.title': 'Keep History After /clear 일시 중지됨',
    'notify.incompatible.body': 'Orca v{version}이(가) 예상된 코드 또는 버전과 일치하지 않습니다. 파일이 수정되지 않았습니다.',
    'notify.applyFailed.title': 'Keep History After /clear 적용 실패',
    'notify.applyFailed.fallback': '패치를 적용할 수 없습니다. 자세한 내용은 플러그인 로그를 확인하세요.',
    'notify.reverted.title': 'Keep History After /clear 복원됨',
    'notify.reverted.body': '원본 Orca v{version} 파일을 복원했습니다. 적용하려면 Orca를 다시 로드하세요(Ctrl+R / Cmd+R).',
    'notify.revertFailed.title': 'Keep History After /clear 복원 실패',
    'notify.revertFailed.fallback': '원본 파일을 복원할 수 없습니다. 자세한 내용은 플러그인 로그를 확인하세요.',
    'command.apply.done': 'Orca v{version}에 패치를 적용했습니다. 활성화하려면 Orca를 다시 로드하세요(Ctrl+R / Cmd+R).',
    'command.apply.already': 'Orca v{version}에 패치가 이미 적용되어 있습니다.',
    'command.apply.failed': '패치를 적용할 수 없습니다: {reason}',
    'command.revert.done': '원본 Orca v{version} 파일을 복원했습니다. 적용하려면 Orca를 다시 로드하세요(Ctrl+R / Cmd+R).',
    'command.revert.already': 'Orca v{version}은(는) 이미 원본 파일을 사용 중입니다.',
    'command.revert.failed': '패치를 되돌릴 수 없습니다: {reason}',
    'command.status.error': '상태: {state} — {reason}',
    'command.status.applied': '적용됨 (/clear 후에도 기록 유지)',
    'command.status.unpatched': '원본 Orca 파일 (미적용)',
    'command.status.partial': '일부 적용됨',
    'command.status.summary': 'Orca v{version}: {label}. 검증된 백업: {backup}.',
    'state.notFound': '찾을 수 없음',
    'state.incompatible': '호환되지 않음',
    'state.syntaxError': '구문 오류',
    'state.backupError': '백업 오류',
    'state.writeError': '쓰기 오류',
    'error.unsupportedVersion': '지원되지 않는 Orca 버전 "{version}"입니다(>={min} 및 <{max} 필요). 파일이 수정되지 않았습니다.',
    'error.codeMismatch': 'Orca v{version}이(가) 예상된 렌더러 코드와 일치하지 않습니다. 파일이 수정되지 않았습니다.',
    'error.matchCounts': '(알림={notices}, 클라이언트={client}, 모호함={ambiguous})',
    'error.markerMissing': '치환 결과 예상된 패치 마커가 생성되지 않았습니다. 변경 없이 중단했습니다.',
    'error.resourcesNotFound': 'Orca 설치의 resources 디렉터리를 찾을 수 없습니다.',
    'error.assetsNotFound': 'Orca 내부에서 app.asar.unpacked/out/renderer/assets를 찾을 수 없습니다.',
    'common.yes': '예',
    'common.no': '아니요'
  },
  'pt-BR': {
    'notify.applied.title': 'Keep History After /clear aplicado',
    'notify.applied.body': 'Patch aplicado ao Orca v{version}. Recarregue o Orca (Ctrl+R / Cmd+R) para ativar.',
    'notify.incompatible.title': 'Keep History After /clear pausado',
    'notify.incompatible.body': 'O Orca v{version} não correspondeu ao código ou versão esperados. Nenhum arquivo foi modificado.',
    'notify.applyFailed.title': 'Falha no Keep History After /clear',
    'notify.applyFailed.fallback': 'Não foi possível aplicar o patch. Verifique os logs do plugin para detalhes.',
    'notify.reverted.title': 'Keep History After /clear revertido',
    'notify.reverted.body': 'Arquivos originais do Orca v{version} restaurados. Recarregue o Orca (Ctrl+R / Cmd+R) para aplicar.',
    'notify.revertFailed.title': 'Falha ao reverter Keep History After /clear',
    'notify.revertFailed.fallback': 'Não foi possível restaurar os arquivos originais. Verifique os logs do plugin para detalhes.',
    'command.apply.done': 'Patch aplicado ao Orca v{version}. Recarregue o Orca (Ctrl+R / Cmd+R) para ativar.',
    'command.apply.already': 'O patch já está aplicado ao Orca v{version}.',
    'command.apply.failed': 'Não foi possível aplicar o patch: {reason}',
    'command.revert.done': 'Arquivos originais do Orca v{version} restaurados. Recarregue o Orca (Ctrl+R / Cmd+R) para aplicar.',
    'command.revert.already': 'O Orca v{version} já está usando seus arquivos originais.',
    'command.revert.failed': 'Não foi possível reverter o patch: {reason}',
    'command.status.error': 'Status: {state} — {reason}',
    'command.status.applied': 'Aplicado (o histórico permanece visível após /clear)',
    'command.status.unpatched': 'Arquivos originais do Orca (sem patch)',
    'command.status.partial': 'Parcialmente aplicado',
    'command.status.summary': 'Orca v{version}: {label}. Backup verificado: {backup}.',
    'state.notFound': 'não encontrado',
    'state.incompatible': 'incompatível',
    'state.syntaxError': 'erro de sintaxe',
    'state.backupError': 'erro de backup',
    'state.writeError': 'erro de escrita',
    'error.unsupportedVersion': 'Versão do Orca não suportada "{version}" (requer >={min} e <{max}). Nenhum arquivo foi modificado.',
    'error.codeMismatch': 'O Orca v{version} não corresponde ao código do renderer esperado. Nenhum arquivo foi modificado.',
    'error.matchCounts': '(avisos={notices}, cliente={client}, ambíguos={ambiguous})',
    'error.markerMissing': 'A substituição não produziu a marca de patch esperada. Abortado sem alterações.',
    'error.resourcesNotFound': 'Não foi possível localizar o diretório resources da instalação do Orca.',
    'error.assetsNotFound': 'Não foi possível encontrar app.asar.unpacked/out/renderer/assets dentro do Orca.',
    'common.yes': 'sim',
    'common.no': 'não'
  },
  de: {
    'notify.applied.title': 'Keep History After /clear angewendet',
    'notify.applied.body': 'Orca v{version} wurde gepatcht. Lade Orca neu (Ctrl+R / Cmd+R), um es zu aktivieren.',
    'notify.incompatible.title': 'Keep History After /clear pausiert',
    'notify.incompatible.body': 'Orca v{version} entsprach nicht dem erwarteten Code oder der erwarteten Version. Es wurden keine Dateien geändert.',
    'notify.applyFailed.title': 'Keep History After /clear fehlgeschlagen',
    'notify.applyFailed.fallback': 'Patch konnte nicht angewendet werden. Sieh in den Plugin-Logs nach Details.',
    'notify.reverted.title': 'Keep History After /clear zurückgesetzt',
    'notify.reverted.body': 'Originaldateien von Orca v{version} wurden wiederhergestellt. Lade Orca neu (Ctrl+R / Cmd+R), um es zu übernehmen.',
    'notify.revertFailed.title': 'Zurücksetzen von Keep History After /clear fehlgeschlagen',
    'notify.revertFailed.fallback': 'Originaldateien konnten nicht wiederhergestellt werden. Sieh in den Plugin-Logs nach Details.',
    'command.apply.done': 'Patch auf Orca v{version} angewendet. Lade Orca neu (Ctrl+R / Cmd+R), um ihn zu aktivieren.',
    'command.apply.already': 'Der Patch ist auf Orca v{version} bereits angewendet.',
    'command.apply.failed': 'Patch konnte nicht angewendet werden: {reason}',
    'command.revert.done': 'Originaldateien von Orca v{version} wurden wiederhergestellt. Lade Orca neu (Ctrl+R / Cmd+R), um es zu übernehmen.',
    'command.revert.already': 'Orca v{version} verwendet bereits seine Originaldateien.',
    'command.revert.failed': 'Patch konnte nicht zurückgesetzt werden: {reason}',
    'command.status.error': 'Status: {state} — {reason}',
    'command.status.applied': 'Angewendet (Verlauf bleibt nach /clear sichtbar)',
    'command.status.unpatched': 'Originaldateien von Orca (ungepatcht)',
    'command.status.partial': 'Teilweise gepatcht',
    'command.status.summary': 'Orca v{version}: {label}. Geprüftes Backup: {backup}.',
    'state.notFound': 'nicht gefunden',
    'state.incompatible': 'inkompatibel',
    'state.syntaxError': 'Syntaxfehler',
    'state.backupError': 'Backup-Fehler',
    'state.writeError': 'Schreibfehler',
    'error.unsupportedVersion': 'Nicht unterstützte Orca-Version „{version}“ (erfordert >={min} und <{max}). Es wurden keine Dateien geändert.',
    'error.codeMismatch': 'Orca v{version} entspricht nicht dem erwarteten Renderer-Code. Es wurden keine Dateien geändert.',
    'error.matchCounts': '(Hinweise={notices}, Client={client}, mehrdeutig={ambiguous})',
    'error.markerMissing': 'Die Ersetzung erzeugte nicht die erwartete Patch-Markierung. Ohne Änderungen abgebrochen.',
    'error.resourcesNotFound': 'Das resources-Verzeichnis der Orca-Installation konnte nicht gefunden werden.',
    'error.assetsNotFound': 'app.asar.unpacked/out/renderer/assets konnte in Orca nicht gefunden werden.',
    'common.yes': 'ja',
    'common.no': 'nein'
  },
  fr: {
    'notify.applied.title': 'Keep History After /clear appliqué',
    'notify.applied.body': 'Orca v{version} a été patché. Rechargez Orca (Ctrl+R / Cmd+R) pour l’activer.',
    'notify.incompatible.title': 'Keep History After /clear en pause',
    'notify.incompatible.body': 'Orca v{version} ne correspond pas au code ou à la version attendus. Aucun fichier n’a été modifié.',
    'notify.applyFailed.title': 'Échec de Keep History After /clear',
    'notify.applyFailed.fallback': 'Impossible d’appliquer le patch. Consultez les journaux du plugin pour plus de détails.',
    'notify.reverted.title': 'Keep History After /clear annulé',
    'notify.reverted.body': 'Fichiers d’origine d’Orca v{version} restaurés. Rechargez Orca (Ctrl+R / Cmd+R) pour appliquer.',
    'notify.revertFailed.title': 'Échec de la restauration de Keep History After /clear',
    'notify.revertFailed.fallback': 'Impossible de restaurer les fichiers d’origine. Consultez les journaux du plugin pour plus de détails.',
    'command.apply.done': 'Patch appliqué à Orca v{version}. Rechargez Orca (Ctrl+R / Cmd+R) pour l’activer.',
    'command.apply.already': 'Le patch est déjà appliqué à Orca v{version}.',
    'command.apply.failed': 'Impossible d’appliquer le patch : {reason}',
    'command.revert.done': 'Fichiers d’origine d’Orca v{version} restaurés. Rechargez Orca (Ctrl+R / Cmd+R) pour appliquer.',
    'command.revert.already': 'Orca v{version} utilise déjà ses fichiers d’origine.',
    'command.revert.failed': 'Impossible d’annuler le patch : {reason}',
    'command.status.error': 'Statut : {state} — {reason}',
    'command.status.applied': 'Appliqué (l’historique reste visible après /clear)',
    'command.status.unpatched': 'Fichiers d’origine d’Orca (non patchés)',
    'command.status.partial': 'Partiellement patché',
    'command.status.summary': 'Orca v{version} : {label}. Sauvegarde vérifiée : {backup}.',
    'state.notFound': 'introuvable',
    'state.incompatible': 'incompatible',
    'state.syntaxError': 'erreur de syntaxe',
    'state.backupError': 'erreur de sauvegarde',
    'state.writeError': 'erreur d’écriture',
    'error.unsupportedVersion': 'Version d’Orca non prise en charge « {version} » (requiert >={min} et <{max}). Aucun fichier n’a été modifié.',
    'error.codeMismatch': 'Orca v{version} ne correspond pas au code de rendu attendu. Aucun fichier n’a été modifié.',
    'error.matchCounts': '(notifications={notices}, client={client}, ambigus={ambiguous})',
    'error.markerMissing': 'Le remplacement n’a pas produit le marqueur de patch attendu. Annulé sans modification.',
    'error.resourcesNotFound': 'Impossible de localiser le dossier resources de l’installation d’Orca.',
    'error.assetsNotFound': 'Impossible de trouver app.asar.unpacked/out/renderer/assets dans Orca.',
    'common.yes': 'oui',
    'common.no': 'non'
  },
  ru: {
    'notify.applied.title': 'Keep History After /clear применён',
    'notify.applied.body': 'Патч применён к Orca v{version}. Перезагрузите Orca (Ctrl+R / Cmd+R), чтобы активировать его.',
    'notify.incompatible.title': 'Keep History After /clear приостановлен',
    'notify.incompatible.body': 'Orca v{version} не соответствует ожидаемому коду или версии. Файлы не изменены.',
    'notify.applyFailed.title': 'Ошибка Keep History After /clear',
    'notify.applyFailed.fallback': 'Не удалось применить патч. Подробности смотрите в журналах плагина.',
    'notify.reverted.title': 'Keep History After /clear откатан',
    'notify.reverted.body': 'Восстановлены исходные файлы Orca v{version}. Перезагрузите Orca (Ctrl+R / Cmd+R), чтобы применить.',
    'notify.revertFailed.title': 'Ошибка отката Keep History After /clear',
    'notify.revertFailed.fallback': 'Не удалось восстановить исходные файлы. Подробности смотрите в журналах плагина.',
    'command.apply.done': 'Патч применён к Orca v{version}. Перезагрузите Orca (Ctrl+R / Cmd+R), чтобы активировать.',
    'command.apply.already': 'Патч уже применён к Orca v{version}.',
    'command.apply.failed': 'Не удалось применить патч: {reason}',
    'command.revert.done': 'Восстановлены исходные файлы Orca v{version}. Перезагрузите Orca (Ctrl+R / Cmd+R), чтобы применить.',
    'command.revert.already': 'Orca v{version} уже использует исходные файлы.',
    'command.revert.failed': 'Не удалось откатить патч: {reason}',
    'command.status.error': 'Статус: {state} — {reason}',
    'command.status.applied': 'Применён (история остаётся видимой после /clear)',
    'command.status.unpatched': 'Исходные файлы Orca (без патча)',
    'command.status.partial': 'Частично пропатчен',
    'command.status.summary': 'Orca v{version}: {label}. Проверенная резервная копия: {backup}.',
    'state.notFound': 'не найдено',
    'state.incompatible': 'несовместимо',
    'state.syntaxError': 'синтаксическая ошибка',
    'state.backupError': 'ошибка резервного копирования',
    'state.writeError': 'ошибка записи',
    'error.unsupportedVersion': 'Неподдерживаемая версия Orca «{version}» (требуется >={min} и <{max}). Файлы не изменены.',
    'error.codeMismatch': 'Orca v{version} не соответствует ожидаемому коду рендерера. Файлы не изменены.',
    'error.matchCounts': '(уведомления={notices}, клиент={client}, неоднозначно={ambiguous})',
    'error.markerMissing': 'Замена не создала ожидаемый маркер патча. Операция отменена без изменений.',
    'error.resourcesNotFound': 'Не удалось найти каталог resources установки Orca.',
    'error.assetsNotFound': 'Не удалось найти app.asar.unpacked/out/renderer/assets внутри Orca.',
    'common.yes': 'да',
    'common.no': 'нет'
  }
}

const LOWER_EXACT = new Map(SUPPORTED_LOCALES.map((loc) => [loc.toLowerCase(), loc]))

function normalizeTag(raw) {
  if (typeof raw !== 'string') return ''
  const cleaned = raw.trim().split('.')[0].split('@')[0].replaceAll('_', '-')
  if (!cleaned) return ''
  const lower = cleaned.toLowerCase()
  if (lower === 'c' || lower === 'posix') return ''
  return cleaned
}

function matchSupportedLocale(raw) {
  const tag = normalizeTag(raw)
  if (!tag) return null
  const lower = tag.toLowerCase()

  const exact = LOWER_EXACT.get(lower)
  if (exact) return exact

  const base = lower.split('-')[0]
  if (base === 'zh') return 'zh-CN'
  if (base === 'pt') return 'pt-BR'
  return LOWER_EXACT.get(base) || null
}

function detectSystemLocale() {
  const candidates = []
  try {
    candidates.push(Intl.DateTimeFormat().resolvedOptions().locale)
  } catch {
    // Ignore Intl errors and fall back to environment variables.
  }
  if (typeof process !== 'undefined' && process.env) {
    candidates.push(process.env.LC_ALL, process.env.LANG)
  }
  for (const candidate of candidates) {
    const matched = matchSupportedLocale(candidate)
    if (matched) return matched
  }
  return 'en'
}

export function resolveLocale(setting) {
  if (typeof setting === 'string') {
    const trimmed = setting.trim()
    if (trimmed && trimmed.toLowerCase() !== 'auto') {
      return matchSupportedLocale(trimmed) || 'en'
    }
  }
  return detectSystemLocale()
}

export function t(locale, key, vars = {}) {
  const resolved = Object.prototype.hasOwnProperty.call(MESSAGES, locale)
    ? locale
    : resolveLocale(locale)
  const template = MESSAGES[resolved]?.[key] ?? MESSAGES.en[key] ?? key
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) && vars[name] !== undefined && vars[name] !== null
      ? String(vars[name])
      : match
  )
}
