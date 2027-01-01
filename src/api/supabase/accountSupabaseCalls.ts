import { ActiveProfile } from '../../shared/entities/profile';
import { supabase } from './supabase';

type DeletedAccountInfo = {
  firstName: string
  lastName:  string
  email:     string
  UserID:    string
};

export const addDeletedAccountInfo = async (values: DeletedAccountInfo) => {
  console.log('passing', values);
  const { data, error } = await supabase
    .from('deletedUsers')
    .insert([
      {
        firstName: values.firstName,
        lastName:  values.lastName,
        email:     values.email,
        uuid:      values.UserID,
      },
    ]);

  if (error) {
    console.log('couldn\'t do it,', error);
  }

  if (data) {
    console.log(data);
  }
};


export const createProfile = async (values: { email: string | undefined, id: string }) => {
  const { data, error } = await supabase
    .from('UserProfiles')
    .insert([
      {
        Email:  values.email,
        UserID: values.id,
      },
    ]);

  if (error) {
    console.log('couldn\'t do it,', error);
  }

  if (data) {
    console.log(data);
  }
};

export const updateProfile = async (values: { username: string, id: string }) => {
  console.log('supabase gets', values);
  const { data, error } = await supabase
    .from('UserProfiles')
    .update({ UserName: values.username })
    .eq('UserID', values.id);

  console.log('supa sends', data, error);

  if (error) {
    console.log('couldn\'t do it,', error);
    throw error;
  }

  if (data) {
    return data as ActiveProfile[];
  }
};

export const deleteProfile = async (id: string) => {
  const { data, error } = await supabase
    .from('UserProfiles')
    .delete()
    .eq('UserID', id);

  if (error) {
    console.log('couldn\'t do it,', error);
    return [];
  }

  if (data) {
    console.log(data);
  }
};

export const grabProfileById = async (id: string) => {
  const { data, error } = await supabase
    .from('UserProfiles')
    .select()
    .eq('UserID', id);

  if (error) {
    console.log('couldn\'t do it,', error);
    return [];
  }

  if (data) {
    return data as ActiveProfile[];
  }
};

/** The user name of a profile, or null when the profile does not exist, has no user name, or the read fails. */
export const grabUserNameById = async (id: string): Promise<string | null> => {
  const { data, error } = await supabase
    .from('UserProfiles')
    .select('UserName')
    .eq('UserID', id)
    .limit(1);

  if (error) {
    console.log('couldn\'t do it,', error);
    return null;
  }

  const userName: unknown = data?.[0]?.UserName;
  return typeof userName === 'string' && userName !== '' ? userName : null;
};

export const grabProfileByUserName = async (userName: string) => {
  const { data, error } = await supabase
    .from('UserProfiles')
    .select()
    .eq('UserName', userName);

  if (error) {
    console.log('couldn\'t do it 5,', error);
    return [];
  }

  if (data) {
    return data as ActiveProfile[];
  }
};

export const getProfileWithStats = async (userId: string) => {
  const { data, error } = await supabase.rpc('get_userprofile_with_stats', {
    userid: userId,
  });

  if (error) {
    console.error('couldn\'t do it 27,', error);
    return [];
  }

  if (data) {
    return data;
  }
};
