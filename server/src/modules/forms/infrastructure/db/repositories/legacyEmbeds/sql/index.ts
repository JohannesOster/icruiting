import {sql} from 'infrastructure/db/utils';
import {join} from 'path';

export default {
  record: sql(join(__dirname, 'record.sql')),
  list: sql(join(__dirname, 'list.sql')),
  dismiss: sql(join(__dirname, 'dismiss.sql')),
};
