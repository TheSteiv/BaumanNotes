import { useTasks } from "@/providers/TasksProvider/TasksProvider";
import "./GroupsRoles.css"

function GroupsRoles() {
    const { groups, toggleMemberAdmin } = useTasks();

  //Показываем только общие группы, где текущий пользователь — владелец
    const ownedGroups = groups.filter((g) => g.isOwner && !g.isDefault);
    return (
        <div className= "groupSettingsList">
            {ownedGroups.length == 0 ? 
                ("У вас пока нет созданных общих групп.") :
                (
            ownedGroups.map((group) => (
            <div key={group.id} className="group-settings-card">
                <h3 className=" ">
                Группа: {group.title} (код приглашения: <code>{group.inviteCode}</code>)
                </h3>

                <div className="groupmemberslist">
                {group.members?.map((member) => (
                    <div key={member.userId}
                         className="groupMemberItem">
                        <p>{member.login}</p>

                        {member.isOwner ? (
                            <strong className="ownerbutton">Владелец</strong>
                        ) : (
                            <button className={member.canEdit ? 'admin_role_button' : 'user_role_button'}
                                    onClick={() => 
                                        toggleMemberAdmin(group.id, member.userId, member.canEdit)}>
                                {member.canEdit ? 'Админ' : 'Участник'}
                            </button>
                        )}
                    </div>
                ))}
                </div>
            </div>)))}
        </div>
    );
}

export default GroupsRoles