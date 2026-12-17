import { describe, expect, it } from 'vitest';
import {
  addAuthorizedAdmin,
  findActiveAdminByEmail,
  getAuthorizedAdmins,
  PRIMARY_OWNER_EMAIL,
  removeAuthorizedAdmin,
  toggleAuthorizedAdminActive,
} from '../../services/repository';

describe('Controlo de Acesso Apenas para Administradores Autorizados (RBAC)', () => {
  it('inclui o proprietário principal como administrador ativo e rejeita intrusos', async () => {
    const admins = await getAuthorizedAdmins();
    const owner = admins.find((a) => a.email === PRIMARY_OWNER_EMAIL);
    expect(owner).toBeDefined();
    expect(owner?.role).toBe('owner');
    expect(owner?.active).toBe(true);

    const activeOwner = await findActiveAdminByEmail(`  ${PRIMARY_OWNER_EMAIL.toUpperCase()} `);
    expect(activeOwner?.email).toBe(PRIMARY_OWNER_EMAIL);

    const intruder = await findActiveAdminByEmail('intruso@exemplo.pt');
    expect(intruder).toBeNull();
  });

  it('permite adicionar administrador, bloqueia duplicados e impede desativar ou remover o proprietário', async () => {
    const added = await addAuthorizedAdmin({
      name: 'Equipa Técnica',
      email: 'EQUIPA@almeidapladur.pt',
      addedBy: PRIMARY_OWNER_EMAIL,
    });
    expect(added.email).toBe('equipa@almeidapladur.pt');
    expect(added.role).toBe('admin');
    expect(added.active).toBe(true);

    const found = await findActiveAdminByEmail('equipa@almeidapladur.pt');
    expect(found?.id).toBe(added.id);

    await expect(
      addAuthorizedAdmin({
        name: 'Duplicado',
        email: 'equipa@almeidapladur.pt',
        addedBy: PRIMARY_OWNER_EMAIL,
      }),
    ).rejects.toThrow();

    // Desativar administrador adicionado
    const toggled = await toggleAuthorizedAdminActive(added.id, PRIMARY_OWNER_EMAIL);
    expect(toggled?.active).toBe(false);
    expect(await findActiveAdminByEmail('equipa@almeidapladur.pt')).toBeNull();

    // Proteção do proprietário principal
    const admins = await getAuthorizedAdmins();
    const owner = admins.find((a) => a.role === 'owner')!;
    await expect(toggleAuthorizedAdminActive(owner.id, PRIMARY_OWNER_EMAIL)).rejects.toThrow();
    await expect(removeAuthorizedAdmin(owner.id, PRIMARY_OWNER_EMAIL)).rejects.toThrow();

    // Remover administrador adicionado
    await removeAuthorizedAdmin(added.id, PRIMARY_OWNER_EMAIL);
    const afterRemove = await getAuthorizedAdmins();
    expect(afterRemove.some((a) => a.id === added.id)).toBe(false);
  });
});
